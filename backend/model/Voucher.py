#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from datetime import datetime
from typing import List

class Voucher(object):
	def isValid(self, aSubtotal : int, aToday : datetime) -> bool:
		if self._startDate is not None and aToday < self._startDate:
			return False
		if self._endDate is not None and aToday > self._endDate:
			return False
		if self._usageLimit is not None and (self._usedCount or 0) >= self._usageLimit:
			return False
		return aSubtotal >= (self._minOrderValue or 0)

	def calculateDiscount(self, aSubtotal : int) -> int:
		return min(self._discountValue, aSubtotal)

	def __init__(self):
		self._id : int = None
		self._code : str = None
		self._discountValue : int = None
		self._minOrderValue : int = None
		self._startDate : datetime = None
		self._endDate : datetime = None
		self._usageLimit : int = None
		self._usedCount : int = None

