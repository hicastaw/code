#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from fastapi import APIRouter, Depends
from backend.model import ShippingAddress
from backend.model import Voucher
from backend.model import Order
from backend.service.CartService import CartService
from backend.service.OrderService import OrderService
from backend.controller.deps import get_con, require
from backend.util.Schemas import AddressBody, CancelBody, PlaceOrderBody, Schemas, VoucherBody
from typing import List


class OrderController(object):
    def __init__(self, con=None):
        self._service = OrderService(con)
        self._cart = CartService(con)

    def getAddresses(self, aCustomerId : int) -> List[ShippingAddress]:
        return self._service.getAddresses(aCustomerId)

    def addAddress(self, aCustomerId : int, aRecipientName : str, aPhone : str, aAddress : str, aIsDefault : bool = False) -> ShippingAddress:
        a = ShippingAddress.ShippingAddress()
        a._recipientName, a._phone, a._address, a._isDefault = aRecipientName, aPhone, aAddress, aIsDefault
        return self._service.addAddress(aCustomerId, a)

    def applyVoucher(self, aCode : str, aSubtotal : int) -> Voucher:
        return self._service.applyVoucher(aCode, aSubtotal)

    def placeOrder(self, aCustomerId : int, aAddressId : int, aVoucherCode : str, aPaymentMethod : str) -> Order:
        return self._service.placeOrder(aCustomerId, aAddressId, aVoucherCode, aPaymentMethod)

    def checkout(self, aCustomerId : int) -> dict:
        addresses = self.getAddresses(aCustomerId)
        default = next((a._id for a in addresses if a._isDefault), addresses[0]._id if addresses else None)
        return {"cart": Schemas.cart(self._cart.getCart(aCustomerId)), "addresses": [Schemas.address(a) for a in addresses],
                "defaultAddressId": default, "paymentMethods": ["cod", "vnpay"]}

    def place(self, aCustomerId : int, aBody : PlaceOrderBody) -> dict:
        order = self.placeOrder(aCustomerId, aBody.addressId, aBody.voucherCode, aBody.paymentMethod)
        res = {"order": Schemas.order(order)}
        url = self._service.paymentUrlFor(order)
        if url:
            res["paymentUrl"] = url
        return res


router = APIRouter(prefix="/orders", tags=["orders"])
customer = require("customer")


@router.get("/checkout")
def checkout(user=Depends(customer), con=Depends(get_con)):
    return OrderController(con).checkout(user._id)


@router.get("/addresses")
def addresses(user=Depends(customer), con=Depends(get_con)):
    return [Schemas.address(a) for a in OrderController(con).getAddresses(user._id)]


@router.post("/addresses")
def add_address(body: AddressBody, user=Depends(customer), con=Depends(get_con)):
    return Schemas.address(OrderController(con).addAddress(user._id, body.recipientName, body.phone, body.address, body.isDefault))


@router.post("/voucher")
def voucher(body: VoucherBody, user=Depends(customer), con=Depends(get_con)):
    v = OrderController(con).applyVoucher(body.code, body.subtotal)
    return {"voucher": {"code": v._code, "discountValue": v._discountValue, "minOrderValue": v._minOrderValue},
            "discount": v.calculateDiscount(body.subtotal)}


@router.post("")
def place_order(body: PlaceOrderBody, user=Depends(customer), con=Depends(get_con)):
    return OrderController(con).place(user._id, body)


@router.get("")
def my_orders(user=Depends(customer), con=Depends(get_con)):
    return [Schemas.orderSummary(o) for o in OrderService(con).getOrders(user._id)]


@router.get("/{order_id}")
def order_detail(order_id: int, user=Depends(customer), con=Depends(get_con)):
    return Schemas.order(OrderService(con).getOrder(user._id, order_id))


@router.post("/{order_id}/cancel")
def cancel(order_id: int, body: CancelBody, user=Depends(customer), con=Depends(get_con)):
    return Schemas.order(OrderService(con).cancelByCustomer(user._id, order_id, body.reason))
