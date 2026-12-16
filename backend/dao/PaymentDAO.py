#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Payment
from backend.dao import DAO
from backend.util.Database import Database
from typing import List


class PaymentDAO(DAO.DAO):
    def _to(self, r) -> Payment.Payment:
        p = Payment.Payment()
        p._id = r["ID"]
        p._type = r["Type"]
        p._amount = r["Amount"]
        p._transactionId = r["TransactionId"]
        p._status = r["Status"]
        p._createdAt = Database.parseDate(r["CreatedAt"])
        p._orderId = r["OrderID"]          # hand-written: FK value kept for lookups
        return p

    def createPayment(self, aP : Payment) -> int:
        oid = aP._order._id if aP._order is not None else aP._orderId
        cur = self._exec("INSERT INTO Payment (OrderID, Type, Amount, TransactionId, Status, CreatedAt) VALUES (?,?,?,?,?,?)",
            (oid, aP._type, aP._amount, aP._transactionId, aP._status, Database.formatDate(aP._createdAt) or Database.now()))
        aP._id = cur.lastrowid
        return aP._id

    def updatePaymentResult(self, aTransactionId : str, aStatus : str) -> None:
        self._exec("UPDATE Payment SET Status = ? WHERE TransactionId = ?", (aStatus, aTransactionId))

    # --- hand-written ---------------------------------------------------------
    def getByOrder(self, aOrderId : int) -> List[Payment.Payment]:
        return [self._to(r) for r in self._all("SELECT * FROM Payment WHERE OrderID = ? ORDER BY ID", (aOrderId,))]

    def getByTransactionId(self, aTransactionId : str) -> Payment.Payment:
        r = self._one("SELECT * FROM Payment WHERE TransactionId = ?", (aTransactionId,))
        return self._to(r) if r else None

    def markSuccessById(self, aPaymentId : int, aTransactionId : str) -> None:
        self._exec("UPDATE Payment SET Status = 'success', TransactionId = ? WHERE ID = ?", (aTransactionId, aPaymentId))

    def markFailedById(self, aPaymentId : int) -> None:
        self._exec("UPDATE Payment SET Status = 'failed' WHERE ID = ?", (aPaymentId,))

    def countByOrder(self, aOrderId : int) -> int:
        return self._one("SELECT COUNT(*) c FROM Payment WHERE OrderID = ?", (aOrderId,))["c"]
