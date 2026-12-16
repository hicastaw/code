#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from fastapi import APIRouter, Depends
from backend.model import Cart
from backend.service.CartService import CartService
from backend.controller.deps import get_con, require
from backend.util.Schemas import ItemBody, NovaError, QuantityBody, Schemas


class CartController(object):
    def __init__(self, con=None):
        self._service = CartService(con)

    def getCart(self, aCustomerId : int) -> Cart:
        return self._service.getCart(aCustomerId)

    def addItem(self, aCustomerId : int, aProductId : int, aQuantity : int) -> Cart:
        return self._service.addItem(aCustomerId, aProductId, aQuantity)

    def updateQuantity(self, aCustomerId : int, aItemId : int, aQuantity : int) -> Cart:
        self._own(aCustomerId, aItemId)
        self._service.updateQuantity(aItemId, aQuantity)
        return self._service.getCart(aCustomerId)

    def removeItem(self, aCustomerId : int, aItemId : int) -> Cart:
        self._own(aCustomerId, aItemId)
        self._service.removeItem(aItemId)
        return self._service.getCart(aCustomerId)

    def _own(self, aCustomerId: int, aItemId: int) -> None:
        if not self._service.ownsItem(aCustomerId, aItemId):
            raise NovaError("CART_ITEM_NOT_FOUND", "Không tìm thấy mặt hàng trong giỏ.", 404)


router = APIRouter(prefix="/cart", tags=["cart"])
customer = require("customer")


@router.get("")
def get_cart(user=Depends(customer), con=Depends(get_con)):
    return Schemas.cart(CartController(con).getCart(user._id))


@router.post("/items")
def add_item(body: ItemBody, user=Depends(customer), con=Depends(get_con)):
    return Schemas.cart(CartController(con).addItem(user._id, body.productId, body.quantity))


@router.patch("/items/{item_id}")
def update_item(item_id: int, body: QuantityBody, user=Depends(customer), con=Depends(get_con)):
    return Schemas.cart(CartController(con).updateQuantity(user._id, item_id, body.quantity))


@router.delete("/items/{item_id}")
def remove_item(item_id: int, user=Depends(customer), con=Depends(get_con)):
    return Schemas.cart(CartController(con).removeItem(user._id, item_id))
