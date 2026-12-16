#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import StockRecord
from backend.dao import DAO
from backend.util.Database import Database
from typing import List


class StockRecordDAO(DAO.DAO):
    def createRecord(self, aProductId : int, aType : str, aQuantity : int, aStaffId : int, aReason : str) -> int:
        cur = self._exec("INSERT INTO StockRecord (ProductID, StaffUserID, Type, Quantity, Reason, CreatedAt) VALUES (?,?,?,?,?,?)",
            (aProductId, aStaffId, aType, aQuantity, aReason, Database.now()))
        return cur.lastrowid

    def getByProduct(self, aProductId : int) -> List[StockRecord.StockRecord]:
        res = []
        for r in self._all("SELECT * FROM StockRecord WHERE ProductID = ? ORDER BY ID DESC", (aProductId,)):
            s = StockRecord.StockRecord()
            s._id, s._type, s._quantity, s._reason = r["ID"], r["Type"], r["Quantity"], r["Reason"]
            s._createdAt = Database.parseDate(r["CreatedAt"])
            res.append(s)
        return res
