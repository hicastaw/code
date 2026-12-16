#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Voucher
from backend.dao import DAO
from backend.util.Database import Database
from typing import List


class VoucherDAO(DAO.DAO):
    def _to(self, r) -> Voucher.Voucher:
        v = Voucher.Voucher()
        v._id = r["ID"]
        v._code = r["Code"]
        v._discountValue = r["DiscountValue"]
        v._minOrderValue = r["MinOrderValue"]
        v._startDate = Database.parseDate(r["StartDate"])
        v._endDate = Database.parseDate(r["EndDate"])
        if v._endDate is not None and len(str(r["EndDate"])) <= 10:
            v._endDate = v._endDate.replace(hour=23, minute=59, second=59)
        v._usageLimit = r["UsageLimit"]
        v._usedCount = r["UsedCount"]
        return v

    def getVoucherByCode(self, aCode : str) -> Voucher:
        r = self._one("SELECT * FROM Voucher WHERE upper(Code) = upper(?)", (aCode or "",))
        return self._to(r) if r else None

    def increaseUsedCount(self, aVoucherId : int) -> None:
        self._exec("UPDATE Voucher SET UsedCount = UsedCount + 1 WHERE ID = ?", (aVoucherId,))

    # --- hand-written ---------------------------------------------------------
    def decreaseUsedCount(self, aVoucherId : int) -> None:
        self._exec("UPDATE Voucher SET UsedCount = MAX(0, UsedCount - 1) WHERE ID = ?", (aVoucherId,))

    def getVoucher(self, aVoucherId : int) -> Voucher.Voucher:
        r = self._one("SELECT * FROM Voucher WHERE ID = ?", (aVoucherId,))
        return self._to(r) if r else None
