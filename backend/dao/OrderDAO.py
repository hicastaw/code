#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Order
from backend.model import OrderItem
from backend.model import OrderHistory
from backend.model import Staff
from backend.model import Customer
from backend.model import Voucher
from backend.dao import DAO
from backend.dao.ProductDAO import ProductDAO
from backend.dao.PaymentDAO import PaymentDAO
from backend.dao.ShipmentDAO import ShipmentDAO
from backend.util.Database import Database
from typing import List


class OrderDAO(DAO.DAO):
    def createOrder(self, aO : Order) -> int:
        cur = self._exec(
            'INSERT INTO "Order" (CustomerUserID, VoucherID, OrderCode, OrderDate, Status, PaymentMethod, Subtotal, Discount, Total, '
            "RecipientName, Phone, Address) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
            (aO._customer._id, aO._voucher._id if aO._voucher is not None else None, aO._orderCode,
             Database.formatDate(aO._orderDate) or Database.now(), aO._status, aO._paymentMethod, aO._subtotal, aO._discount or 0,
             aO._total, aO._recipientName, aO._phone, aO._address))
        aO._id = cur.lastrowid
        for it in aO._items:
            it._id = self._exec("INSERT INTO OrderItem (OrderID, ProductID, Quantity, UnitPrice) VALUES (?,?,?,?)",
                (aO._id, it._product._id, it._quantity, it._unitPrice)).lastrowid
        return aO._id

    def updateStatus(self, aOrderId : int, aStatus : str) -> None:
        self._exec('UPDATE "Order" SET Status = ? WHERE ID = ?', (aStatus, aOrderId))

    def addHistory(self, aH : OrderHistory) -> None:
        aH._id = self._exec(
            "INSERT INTO OrderHistory (OrderID, StaffUserID, FromStatus, ToStatus, Note, ChangedAt) VALUES (?,?,?,?,?,?)",
            (aH._order._id, aH._changedBy._id if aH._changedBy is not None else None, aH._fromStatus, aH._toStatus, aH._note,
             Database.formatDate(aH._changedAt) or Database.now())).lastrowid

    # --- queries and hydration ------------------------------------------------
    def _toOrder(self, r) -> Order.Order:
        o = Order.Order()
        o._id, o._orderCode, o._status, o._paymentMethod = r["ID"], r["OrderCode"], r["Status"], r["PaymentMethod"]
        o._orderDate = Database.parseDate(r["OrderDate"])
        o._subtotal, o._discount, o._total = r["Subtotal"], r["Discount"], r["Total"]
        o._recipientName, o._phone, o._address = r["RecipientName"], r["Phone"], r["Address"]
        o._customer = Customer.Customer()
        o._customer._id = r["CustomerUserID"]
        if r["VoucherID"] is not None:
            o._voucher = Voucher.Voucher()
            o._voucher._id = r["VoucherID"]
        return o

    def _fill(self, orders: list, light: bool = False) -> list:
        if not orders:
            return orders
        pdao = ProductDAO(self._con)
        for o in orders:
            rows = self._all("SELECT * FROM OrderItem WHERE OrderID = ? ORDER BY ID", (o._id,))
            prods = pdao.getProductsByIds([x["ProductID"] for x in rows])
            for x in rows:
                it = OrderItem.OrderItem()
                it._id, it._quantity, it._unitPrice, it._order, it._product = x["ID"], x["Quantity"], x["UnitPrice"], o, prods.get(x["ProductID"])
                o._items.append(it)
            c = self._one('SELECT FullName, Phone, Email FROM "User" WHERE ID = ?', (o._customer._id,))
            if c:
                o._customer._fullName, o._customer._phone, o._customer._email = c["FullName"], c["Phone"], c["Email"]
            if o._voucher is not None:
                v = self._one("SELECT Code, DiscountValue FROM Voucher WHERE ID = ?", (o._voucher._id,))
                o._voucher._code, o._voucher._discountValue = v["Code"], v["DiscountValue"]
            if light:
                continue
            for h in self._all('SELECT h.*, u.FullName FROM OrderHistory h LEFT JOIN "User" u ON u.ID = h.StaffUserID '
                               "WHERE h.OrderID = ? ORDER BY h.ID", (o._id,)):
                oh = OrderHistory.OrderHistory()
                oh._id, oh._fromStatus, oh._toStatus, oh._note = h["ID"], h["FromStatus"], h["ToStatus"], h["Note"]
                oh._changedAt = Database.parseDate(h["ChangedAt"])
                oh._order = o
                if h["StaffUserID"] is not None:
                    oh._changedBy = Staff.Staff()
                    oh._changedBy._id, oh._changedBy._fullName = h["StaffUserID"], h["FullName"]
                o._histories.append(oh)
            o._payments = PaymentDAO(self._con).getByOrder(o._id)
            o._shipment = ShipmentDAO(self._con).getByOrder(o._id)
        return orders

    def getOrder(self, aOrderId : int) -> Order.Order:
        r = self._one('SELECT * FROM "Order" WHERE ID = ?', (aOrderId,))
        return self._fill([self._toOrder(r)])[0] if r else None

    def getByCode(self, aCode : str) -> Order.Order:
        r = self._one('SELECT * FROM "Order" WHERE OrderCode = ?', (aCode,))
        return self._fill([self._toOrder(r)])[0] if r else None

    def getOrdersByCustomer(self, aCustomerId : int) -> List[Order.Order]:
        rows = self._all('SELECT * FROM "Order" WHERE CustomerUserID = ? ORDER BY ID DESC', (aCustomerId,))
        return self._fill([self._toOrder(r) for r in rows], light=True)

    def getCustomerHistory(self, aCustomerId : int, aLimit : int = 20) -> list:
        rows = self._all(
            'SELECT h.ID, h.OrderID, o.OrderCode, h.ToStatus, h.Note, h.ChangedAt '
            'FROM OrderHistory h JOIN "Order" o ON o.ID = h.OrderID '
            'WHERE o.CustomerUserID = ? ORDER BY h.ChangedAt DESC, h.ID DESC LIMIT ?',
            (aCustomerId, aLimit))
        return [dict(r) for r in rows]

    def searchOrders(self, aStatuses : list = None, aKeyword : str = None, aSalesView : bool = False) -> List[Order.Order]:
        sql = ('SELECT o.* FROM "Order" o JOIN "User" u ON u.ID = o.CustomerUserID WHERE 1=1')
        params = []
        if aStatuses:
            sql += " AND o.Status IN (%s)" % ",".join("?" * len(aStatuses))
            params += list(aStatuses)
        if aKeyword:
            like = "%" + aKeyword.lower() + "%"
            sql += " AND (lower(o.OrderCode) LIKE ? OR lower(o.RecipientName) LIKE ? OR o.Phone LIKE ? OR lower(u.FullName) LIKE ?)"
            params += [like, like, "%" + aKeyword + "%", like]
        order = " ORDER BY o.ID DESC"
        if aSalesView:
            # imported review customers (rv_N, see tools/build_db.py) are not real customers: hide their historical orders
            sql += " AND SUBSTR(u.Username, 1, 3) <> 'rv_'"
            order = " ORDER BY o.OrderDate DESC, o.ID DESC"      # newest first by order date
        rows = self._all(sql + order, tuple(params))
        return self._fill([self._toOrder(r) for r in rows], light=True)
