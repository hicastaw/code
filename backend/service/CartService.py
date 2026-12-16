#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Cart
from backend.dao.CartDAO import CartDAO
from backend.dao.ProductDAO import ProductDAO
from backend.util.Schemas import NovaError
from typing import List


class CartService(object):
    def __init__(self, con=None):
        self._con = con
        self._carts = CartDAO(con)
        self._products = ProductDAO(con)

    def getCart(self, aCustomerId : int) -> Cart:
        cart = self._carts.getCart(aCustomerId)
        self._carts.commit()
        return cart

    def addItem(self, aCustomerId : int, aProductId : int, aQuantity : int) -> Cart:
        if aQuantity < 1:
            raise NovaError("INVALID_QUANTITY", "Số lượng phải lớn hơn 0.", 422)
        p = self._products.getProduct(aProductId)
        if p is None or p._status != "visible":
            raise NovaError("PRODUCT_NOT_FOUND", "Không tìm thấy sản phẩm.", 404)
        cart = self._carts.getCart(aCustomerId)
        have = sum(i._quantity for i in cart._items if i._product._id == aProductId)
        self._ensureStock(p, have + aQuantity)
        self._carts.addItem(cart._id, aProductId, aQuantity)
        self._carts.commit()
        return self._carts.getCart(aCustomerId)

    def updateQuantity(self, aItemId : int, aQuantity : int) -> None:
        if aQuantity < 0:
            raise NovaError("INVALID_QUANTITY", "Số lượng không hợp lệ.", 422)
        ref = self._carts.getItemRef(aItemId)
        if ref is None:
            raise NovaError("CART_ITEM_NOT_FOUND", "Không tìm thấy mặt hàng trong giỏ.", 404)
        if aQuantity == 0:
            return self.removeItem(aItemId)
        self._ensureStock(self._products.getProduct(ref[1]), aQuantity)
        self._carts.updateItem(aItemId, aQuantity)
        self._carts.commit()

    def removeItem(self, aItemId : int) -> None:
        self._carts.removeItem(aItemId)
        self._carts.commit()

    def ownsItem(self, aCustomerId : int, aItemId : int) -> bool:
        return any(i._id == aItemId for i in self._carts.getCart(aCustomerId)._items)

    def _ensureStock(self, product, quantity: int) -> None:
        if not product.checkStock(quantity):
            avail = max(0, product._stockQuantity - product._reservedQuantity)
            raise NovaError("OUT_OF_STOCK", "Sản phẩm \"%s\" chỉ còn %d trong kho." % (product._name, avail), 409,
                            {"productId": product._id, "available": avail})
