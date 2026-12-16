#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from datetime import datetime
from backend.model import Order
from backend.model import Shipment
from backend.dao.OrderDAO import OrderDAO
from backend.dao.PaymentDAO import PaymentDAO
from backend.dao.ProductDAO import ProductDAO
from backend.dao.ShipmentDAO import ShipmentDAO
from backend.dao.StockRecordDAO import StockRecordDAO
from backend.integration.ShippingProviderClient import ShippingProviderClient
from backend.service.OrderService import OrderService
from backend.util.Schemas import NovaError, Schemas
from backend.util.Text import normalize
from typing import List


class FulfilmentService(object):
    """Warehouse staff: pack, hand over to the carrier, manage stock."""

    def __init__(self, con=None):
        self._orders = OrderDAO(con)
        self._products = ProductDAO(con)
        self._shipments = ShipmentDAO(con)
        self._records = StockRecordDAO(con)
        self._shipping = ShippingProviderClient()
        self._orderService = OrderService(con)

    def getOrders(self, aStage : str = "to_prepare") -> List[Order]:
        status = {"packed": "packed", "handed_over": "handed_over"}.get(aStage, "confirmed")
        orders = [self._orders.getOrder(o._id) for o in self._orders.searchOrders([status])]
        for o in orders:
            o._shipment = self._shipments.getByOrder(o._id)
        return orders

    def _get(self, aOrderId: int, aStatus: str, aMsg: str) -> Order:
        o = self._orders.getOrder(aOrderId)
        if o is None:
            raise NovaError("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng.", 404)
        if o._status != aStatus:
            raise NovaError("INVALID_STATUS", aMsg, 409, {"status": o._status})
        return o

    def packOrder(self, aOrderId : int, aWeight : float, aStaffId : int) -> Order:
        o = self._get(aOrderId, "confirmed", "Chỉ đóng gói được đơn đã xác nhận.")
        try:
            s = Shipment.Shipment()
            s._weight, s._status = aWeight, "created"
            s._codAmount = o._total if o._paymentMethod == "cod" else 0
            self._shipments.createShipment(o._id, s)
            self._orders.updateStatus(o._id, "packed")
            self._orderService._history(o, "confirmed", "packed", aStaffId, "Đã đóng gói, khối lượng %s kg" % aWeight)
            self._orders.commit()
        except Exception:
            self._orders.rollback()
            raise
        return self._orders.getOrder(aOrderId)

    def handOver(self, aOrderId : int, aStaffId : int) -> Order:
        o = self._get(aOrderId, "packed", "Chỉ bàn giao được đơn đã đóng gói.")
        try:
            s = self._shipments.getByOrder(o._id)
            if s is None:
                s = Shipment.Shipment()
                s._weight, s._status, s._codAmount = 0.5, "created", (o._total if o._paymentMethod == "cod" else 0)
                self._shipments.createShipment(o._id, s)
            s.updateTrackingCode(self._shipping.createShipment(o, s._weight))
            s._status, s._handedOverAt = "handed_over", datetime.now()
            self._shipments.updateShipment(s)
            for it in o._items:
                p = self._products.getProduct(it._product._id)
                p.deductStock(it._quantity)
                self._products.updateStock(p)
                self._records.createRecord(p._id, "issue", it._quantity, aStaffId, "Xuất kho đơn " + o._orderCode)
            self._orders.updateStatus(o._id, "handed_over")
            self._orderService._history(o, "packed", "handed_over", aStaffId, "Bàn giao cho GHN, mã vận đơn " + s._trackingCode)
            self._orders.commit()
        except Exception:
            self._orders.rollback()
            raise
        return self._orders.getOrder(aOrderId)

    def markDelivered(self, aOrderId : int, aStaffId : int) -> Order:
        """Simulated GHN delivery callback: shipment delivered, order handed_over -> delivered, COD payment collected."""
        o = self._get(aOrderId, "handed_over", "Chỉ xác nhận giao thành công cho đơn đã bàn giao.")
        try:
            s = self._shipments.getByOrder(o._id)
            s._status = self._shipping.simulateDeliveryCallback(s._trackingCode)
            self._shipments.updateShipment(s)
            self._orders.updateStatus(o._id, "delivered")
            self._orderService._history(o, "handed_over", "delivered", aStaffId, "GHN báo giao thành công")
            if o._paymentMethod == "cod":
                for p in o._payments:
                    if p._type == "payment" and p._status == "pending":
                        PaymentDAO(self._orders._con).markSuccessById(p._id, "COD-" + o._orderCode)
            self._orders.commit()
        except Exception:
            self._orders.rollback()
            raise
        return self._orders.getOrder(aOrderId)

    def getStock(self, aKeyword : str = None) -> list:
        res = []
        for p in self._products.getAll(True):
            if aKeyword and normalize(aKeyword) not in normalize(p._name + " " + (p._sku or "")):
                continue
            res.append(self._stockRow(p))
        return res

    def adjustStock(self, aProductId : int, aType : str, aQuantity : int, aReason : str, aStaffId : int) -> dict:
        if aType not in ("receipt", "issue", "adjustment") or aQuantity == 0 or (aType != "adjustment" and aQuantity < 0):
            raise NovaError("INVALID_STOCK_OPERATION", "Loại hoặc số lượng điều chỉnh kho không hợp lệ.", 422)
        try:
            self._orders.begin()
            p = self._products.getProduct(aProductId)
            if p is None:
                raise NovaError("PRODUCT_NOT_FOUND", "Không tìm thấy sản phẩm.", 404)
            delta = -aQuantity if aType == "issue" else aQuantity
            if p._stockQuantity + delta < p._reservedQuantity:
                raise NovaError("INSUFFICIENT_STOCK", "Tồn kho sau điều chỉnh không được thấp hơn số lượng đã giữ cho đơn hàng.", 409,
                                {"stockQuantity": p._stockQuantity, "reservedQuantity": p._reservedQuantity})
            p._stockQuantity += delta
            self._products.updateStock(p)
            self._records.createRecord(p._id, aType, aQuantity, aStaffId, aReason)
            self._orders.commit()
        except Exception:
            self._orders.rollback()
            raise
        return self._stockRow(self._products.getProduct(aProductId))

    @staticmethod
    def _stockRow(p) -> dict:
        return {"product": Schemas.product(p), "stockQuantity": p._stockQuantity, "reservedQuantity": p._reservedQuantity,
                "available": p._stockQuantity - p._reservedQuantity}
