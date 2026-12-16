#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Cart
from backend.model import CartItem
from backend.dao import DAO
from backend.dao.ProductDAO import ProductDAO
from backend.util.Database import Database
from typing import List


class CartDAO(DAO.DAO):
    def getCart(self, aCustomerId : int) -> Cart:
        r = self._one("SELECT * FROM Cart WHERE CustomerUserID = ?", (aCustomerId,))
        if r is None:
            cid = self._exec("INSERT INTO Cart (CustomerUserID, CreatedAt, UpdatedAt) VALUES (?,?,?)", (aCustomerId, Database.now(), Database.now())).lastrowid
            r = self._one("SELECT * FROM Cart WHERE ID = ?", (cid,))
        cart = Cart.Cart()
        cart._id = r["ID"]
        cart._createdAt = Database.parseDate(r["CreatedAt"])
        cart._updatedAt = Database.parseDate(r["UpdatedAt"])
        rows = self._all("SELECT * FROM CartItem WHERE CartID = ? ORDER BY ID", (cart._id,))
        products = ProductDAO(self._con).getProductsByIds([x["ProductID"] for x in rows])
        for x in rows:
            if x["ProductID"] not in products:
                continue
            it = CartItem.CartItem()
            it._id, it._quantity, it._cart, it._product = x["ID"], x["Quantity"], cart, products[x["ProductID"]]
            it._addedAt = Database.parseDate(x["AddedAt"])
            cart._items.append(it)
        return cart

    def updateItem(self, aItemId : int, aQuantity : int) -> None:
        self._exec("UPDATE CartItem SET Quantity = ? WHERE ID = ?", (aQuantity, aItemId))
        self._touchByItem(aItemId)

    def removeItem(self, aItemId : int) -> None:
        self._touchByItem(aItemId)
        self._exec("DELETE FROM CartItem WHERE ID = ?", (aItemId,))

    def clearCart(self, aCartId : int) -> None:
        self._exec("DELETE FROM CartItem WHERE CartID = ?", (aCartId,))
        self._exec("UPDATE Cart SET UpdatedAt = ? WHERE ID = ?", (Database.now(), aCartId))

    # --- hand-written ---------------------------------------------------------
    def _touchByItem(self, aItemId : int) -> None:
        self._exec("UPDATE Cart SET UpdatedAt = ? WHERE ID = (SELECT CartID FROM CartItem WHERE ID = ?)", (Database.now(), aItemId))

    def addItem(self, aCartId : int, aProductId : int, aQuantity : int) -> int:
        r = self._one("SELECT ID, Quantity FROM CartItem WHERE CartID = ? AND ProductID = ?", (aCartId, aProductId))
        if r:
            self.updateItem(r["ID"], r["Quantity"] + aQuantity)
            return r["ID"]
        iid = self._exec("INSERT INTO CartItem (CartID, ProductID, Quantity, AddedAt) VALUES (?,?,?,?)", (aCartId, aProductId, aQuantity, Database.now())).lastrowid
        self._exec("UPDATE Cart SET UpdatedAt = ? WHERE ID = ?", (Database.now(), aCartId))
        return iid

    def getItemRef(self, aItemId : int):
        """(cartId, productId, quantity) of a cart item or None."""
        r = self._one("SELECT CartID, ProductID, Quantity FROM CartItem WHERE ID = ?", (aItemId,))
        return (r["CartID"], r["ProductID"], r["Quantity"]) if r else None
