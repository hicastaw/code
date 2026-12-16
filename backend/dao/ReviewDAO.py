#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Review
from backend.model import OrderItem
from backend.model import Order
from backend.model import Customer
from backend.dao import DAO
from backend.util.Database import Database
from typing import List


class ReviewDAO(DAO.DAO):
    def getReviews(self, aProductId : int, aLimit : int = 20) -> List[Review.Review]:
        rows = self._all(
            'SELECT r.ID, r.Rating, r.Comment, r.CreatedAt, u.FullName FROM Review r '
            'JOIN OrderItem oi ON oi.ID = r.OrderItemID JOIN "Order" o ON o.ID = oi.OrderID '
            'JOIN "User" u ON u.ID = o.CustomerUserID WHERE oi.ProductID = ? ORDER BY r.CreatedAt DESC, r.ID DESC LIMIT ?',
            (aProductId, aLimit))
        res = []
        for r in rows:
            rv = Review.Review()
            rv._id, rv._rating, rv._comment = r["ID"], r["Rating"], r["Comment"]
            rv._createdAt = Database.parseDate(r["CreatedAt"])
            rv._orderItem = OrderItem.OrderItem()
            rv._orderItem._order = Order.Order()
            rv._orderItem._order._customer = Customer.Customer()
            rv._orderItem._order._customer._fullName = r["FullName"]
            res.append(rv)
        return res

    def createReview(self, aOrderItemId : int, aRating : int, aComment : str, aCreatedAt : str = None) -> int:
        cur = self._exec("INSERT INTO Review (OrderItemID, Rating, Comment, CreatedAt) VALUES (?,?,?,?)",
            (aOrderItemId, aRating, aComment, aCreatedAt or Database.now()))
        return cur.lastrowid
