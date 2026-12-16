#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
import secrets
from datetime import datetime
from backend.model import ShippingAddress
from backend.model import Voucher
from backend.model import Order
from backend.model import OrderItem
from backend.model import OrderHistory
from backend.model import Payment
from backend.model import Staff
from backend.dao.CartDAO import CartDAO
from backend.dao.OrderDAO import OrderDAO
from backend.dao.PaymentDAO import PaymentDAO
from backend.dao.ProductDAO import ProductDAO
from backend.dao.ShippingAddressDAO import ShippingAddressDAO
from backend.dao.VoucherDAO import VoucherDAO
from backend.integration.PaymentGatewayClient import PaymentGatewayClient
from backend.util.Database import Database
from backend.util.Schemas import NovaError
from typing import List


def fmtVnd(n: int) -> str:
    return "{:,}".format(n).replace(",", ".") + "₫"


class OrderService(object):
    def __init__(self, con=None):
        self._con = con
        self._orders = OrderDAO(con)
        self._carts = CartDAO(con)
        self._products = ProductDAO(con)
        self._addresses = ShippingAddressDAO(con)
        self._vouchers = VoucherDAO(con)
        self._payments = PaymentDAO(con)
        self._gateway = PaymentGatewayClient()

    # --- addresses / voucher ----------------------------------------------------
    def getAddresses(self, aCustomerId : int) -> List[ShippingAddress]:
        return self._addresses.getAddresses(aCustomerId)

    def addAddress(self, aCustomerId : int, aA : ShippingAddress) -> ShippingAddress:
        self._addresses.addAddress(aCustomerId, aA)
        self._addresses.commit()
        return aA

    def applyVoucher(self, aCode : str, aSubtotal : int) -> Voucher:
        v = self._vouchers.getVoucherByCode((aCode or "").strip())
        now = datetime.now()
        if v is None:
            raise NovaError("VOUCHER_INVALID", "Mã giảm giá không tồn tại.", 400)
        if v._startDate is not None and now < v._startDate:
            raise NovaError("VOUCHER_INVALID", "Mã giảm giá chưa đến thời gian áp dụng.", 400)
        if v._endDate is not None and now > v._endDate:
            raise NovaError("VOUCHER_INVALID", "Mã giảm giá đã hết hạn.", 400)
        if v._usageLimit is not None and v._usedCount >= v._usageLimit:
            raise NovaError("VOUCHER_INVALID", "Mã giảm giá đã hết lượt sử dụng.", 400)
        if not v.isValid(aSubtotal, now):
            raise NovaError("VOUCHER_INVALID", "Đơn hàng cần tối thiểu %s để áp dụng mã này." % fmtVnd(v._minOrderValue), 400,
                            {"minOrderValue": v._minOrderValue})
        return v

    # --- place order ---------------------------------------------------------------
    def placeOrder(self, aCustomerId : int, aAddressId : int, aVoucherCode : str, aPaymentMethod : str) -> Order:
        if aPaymentMethod not in ("cod", "vnpay"):
            raise NovaError("INVALID_PAYMENT_METHOD", "Phương thức thanh toán không hợp lệ.", 422)
        try:
            self._orders.begin()
            cart = self._carts.getCart(aCustomerId)
            if not cart._items:
                raise NovaError("CART_EMPTY", "Giỏ hàng đang trống.", 409)
            addr = self._addresses.getAddress(aAddressId, aCustomerId)
            if addr is None:
                raise NovaError("ADDRESS_NOT_FOUND", "Không tìm thấy địa chỉ giao hàng.", 404)
            order = Order.Order()
            order._customer = self._customerRef(aCustomerId)
            for ci in cart._items:
                p = self._products.getProduct(ci._product._id)
                if p is None or p._status != "visible" or not p.reserveStock(ci._quantity):
                    avail = max(0, p._stockQuantity - p._reservedQuantity) if p else 0
                    raise NovaError("OUT_OF_STOCK", "Sản phẩm \"%s\" không đủ hàng (còn %d)." % (ci._product._name, avail), 409,
                                    {"productId": ci._product._id, "available": avail})
                self._products.updateStock(p)
                oi = OrderItem.OrderItem()
                oi._product, oi._quantity, oi._unitPrice, oi._order = p, ci._quantity, p._price, order
                order._items.append(oi)
            order._discount = 0
            order.calculateTotal()
            if aVoucherCode:
                v = self.applyVoucher(aVoucherCode, order._subtotal)
                order._voucher = v
                order._discount = v.calculateDiscount(order._subtotal)
                self._vouchers.increaseUsedCount(v._id)
            order.calculateTotal()
            order._orderDate = datetime.now()
            order._paymentMethod = aPaymentMethod
            order._status = "pending_payment" if aPaymentMethod == "vnpay" else "pending_confirmation"
            order._recipientName, order._phone, order._address = addr._recipientName, addr._phone, addr._address
            order._orderCode = self._newCode()
            self._orders.createOrder(order)
            self._history(order, None, order._status, None, "Khách đặt hàng")
            pay = Payment.Payment()
            pay._order, pay._type, pay._amount, pay._status = order, "payment", order._total, "pending"
            pay._transactionId = (order._orderCode + "T1") if aPaymentMethod == "vnpay" else None
            self._payments.createPayment(pay)
            self._carts.clearCart(cart._id)
            self._orders.commit()
        except Exception:
            self._orders.rollback()
            raise
        return self._orders.getOrder(order._id)

    def paymentUrlFor(self, aOrder : Order):
        if aOrder._paymentMethod == "vnpay" and aOrder._status == "pending_payment":
            return self._gateway.createPaymentUrl(aOrder)
        return None

    def handlePaymentResult(self, aParams : dict) -> Order:
        if not self._gateway.verifyResult(aParams):
            raise NovaError("INVALID_SIGNATURE", "Chữ ký giao dịch không hợp lệ.", 400)
        pay = self._payments.getByTransactionId(aParams.get("vnp_TxnRef", ""))
        if pay is None:
            raise NovaError("PAYMENT_NOT_FOUND", "Không tìm thấy giao dịch thanh toán.", 404)
        if str(aParams.get("vnp_Amount")) != str(pay._amount * 100):
            raise NovaError("AMOUNT_MISMATCH", "Số tiền thanh toán không khớp với đơn hàng.", 400, {"orderId": pay._orderId})
        order = self._orders.getOrder(pay._orderId)
        if pay._status != "pending":
            return order                                   # idempotent
        try:
            ok = aParams.get("vnp_ResponseCode") == "00" and aParams.get("vnp_TransactionStatus", "00") == "00"
            if ok:
                pay.markSuccess(pay._transactionId)
                self._payments.updatePaymentResult(pay._transactionId, pay._status)
                if order._status == "pending_payment":
                    self._orders.updateStatus(order._id, "pending_confirmation")
                    self._history(order, "pending_payment", "pending_confirmation", None, "Thanh toán VNPay thành công")
            else:
                pay.markFailed()
                self._payments.updatePaymentResult(pay._transactionId, pay._status)
                self._history(order, order._status, order._status, None, "Thanh toán VNPay thất bại hoặc bị huỷ")
            self._orders.commit()
        except Exception:
            self._orders.rollback()
            raise
        return self._orders.getOrder(order._id)

    def retryPayment(self, aCustomerId : int, aOrderId : int) -> str:
        order = self.getOrder(aCustomerId, aOrderId)
        if order._paymentMethod != "vnpay" or order._status != "pending_payment":
            raise NovaError("ORDER_NOT_PAYABLE", "Đơn hàng này không thể thanh toán lại.", 409)
        try:
            for p in order._payments:
                if p._status == "pending":
                    self._payments.updatePaymentResult(p._transactionId, "failed")
            pay = Payment.Payment()
            pay._order, pay._type, pay._amount, pay._status = order, "payment", order._total, "pending"
            pay._transactionId = "%sT%d" % (order._orderCode, self._payments.countByOrder(order._id) + 1)
            self._payments.createPayment(pay)
            self._orders.commit()
        except Exception:
            self._orders.rollback()
            raise
        return self._gateway.createPaymentUrl(self._orders.getOrder(order._id))

    # --- queries -------------------------------------------------------------------
    def getOrders(self, aCustomerId : int) -> list:
        return self._orders.getOrdersByCustomer(aCustomerId)

    def getOrder(self, aCustomerId : int, aOrderId : int) -> Order:
        o = self._orders.getOrder(aOrderId)
        if o is None or o._customer._id != aCustomerId:
            raise NovaError("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng.", 404)
        return o

    def lookupOrderId(self, aTxnRef : str) -> int:
        p = self._payments.getByTransactionId(aTxnRef or "")
        return p._orderId if p else None

    def getCustomerHistory(self, aCustomerId : int, aLimit : int = 20) -> list:
        return self._orders.getCustomerHistory(aCustomerId, aLimit)

    # --- cancellation ----------------------------------------------------------------
    def cancelByCustomer(self, aCustomerId : int, aOrderId : int, aReason : str) -> Order:
        o = self.getOrder(aCustomerId, aOrderId)
        if o._status not in ("pending_payment", "pending_confirmation"):
            raise NovaError("ORDER_NOT_CANCELLABLE", "Chỉ có thể huỷ đơn hàng đang chờ xác nhận hoặc chờ thanh toán.", 409)
        return self.cancelOrder(o, aReason or "Khách huỷ đơn", None)

    def cancelOrder(self, aOrder : Order, aReason : str, aStaffId : int = None) -> Order:
        """Release reserved stock, refund a paid payment, restore voucher usage, record history."""
        try:
            self._orders.begin()
            for it in aOrder._items:
                p = self._products.getProduct(it._product._id)
                p.releaseStock(it._quantity)
                self._products.updateStock(p)
            for pay in aOrder._payments:
                if pay._type == "payment" and pay._status == "pending":
                    if pay._transactionId is not None:
                        self._payments.updatePaymentResult(pay._transactionId, "failed")
                    else:
                        self._payments.markFailedById(pay._id)
            paid = [p for p in aOrder._payments if p._type == "payment" and p._status == "success"]
            if paid:
                ref = Payment.Payment()
                ref._order, ref._type, ref._amount, ref._status = aOrder, "refund", paid[-1]._amount, "success"
                ref._transactionId = "%sR%d" % (aOrder._orderCode, self._payments.countByOrder(aOrder._id) + 1)
                self._payments.createPayment(ref)
            if aOrder._voucher is not None:
                self._vouchers.decreaseUsedCount(aOrder._voucher._id)
            old = aOrder._status
            aOrder.changeStatus("cancelled")
            self._orders.updateStatus(aOrder._id, "cancelled")
            self._history(aOrder, old, "cancelled", aStaffId, aReason)
            self._orders.commit()
        except Exception:
            self._orders.rollback()
            raise
        return self._orders.getOrder(aOrder._id)

    # --- helpers ---------------------------------------------------------------------
    def _history(self, aOrder, aFrom, aTo, aStaffId, aNote) -> None:
        h = OrderHistory.OrderHistory()
        h._order, h._fromStatus, h._toStatus, h._note, h._changedAt = aOrder, aFrom, aTo, aNote, datetime.now()
        if aStaffId is not None:
            h._changedBy = Staff.Staff()
            h._changedBy._id = aStaffId
        self._orders.addHistory(h)

    def _customerRef(self, aCustomerId : int):
        from backend.model import Customer
        c = Customer.Customer()
        c._id = aCustomerId
        return c

    def _newCode(self) -> str:
        while True:
            code = "NV" + datetime.now().strftime("%y%m%d") + "".join(secrets.choice("0123456789") for _ in range(5))
            if self._orders.getByCode(code) is None:
                return code
