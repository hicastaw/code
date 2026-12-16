#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from datetime import datetime
from backend.model import Order
from backend.dao.OrderDAO import OrderDAO
from backend.service.OrderService import OrderService
from backend.util.Schemas import NovaError
from typing import List


class OrderProcessingService(object):
    """Sales staff: review, confirm or cancel customer orders."""

    def __init__(self, con=None):
        self._orders = OrderDAO(con)
        self._orderService = OrderService(con)

    def getOrders(self, aStatus : str = None, aKeyword : str = None) -> List[Order]:
        return self._orders.searchOrders([aStatus] if aStatus else None, aKeyword, aSalesView=True)

    def getOrder(self, aOrderId : int) -> Order:
        o = self._orders.getOrder(aOrderId)
        if o is None:
            raise NovaError("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng.", 404)
        return o

    def confirmOrder(self, aOrderId : int, aStaffId : int) -> Order:
        o = self.getOrder(aOrderId)
        if o._status != "pending_confirmation":
            raise NovaError("INVALID_STATUS", "Chỉ xác nhận được đơn đang ở trạng thái chờ xác nhận.", 409, {"status": o._status})
        try:
            old = o._status
            o.changeStatus("confirmed")
            self._orders.updateStatus(o._id, o._status)
            self._orderService._history(o, old, "confirmed", aStaffId, "Nhân viên bán hàng xác nhận đơn")
            self._orders.commit()
        except Exception:
            self._orders.rollback()
            raise
        return self._orders.getOrder(aOrderId)

    def cancelOrder(self, aOrderId : int, aStaffId : int, aReason : str) -> Order:
        o = self.getOrder(aOrderId)
        if o._status not in ("pending_payment", "pending_confirmation", "confirmed"):
            raise NovaError("ORDER_NOT_CANCELLABLE", "Không thể huỷ đơn ở trạng thái hiện tại.", 409, {"status": o._status})
        return self._orderService.cancelOrder(o, aReason or "Nhân viên huỷ đơn", aStaffId)
