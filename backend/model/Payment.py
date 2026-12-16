#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from datetime import datetime
from backend.model import Order
from typing import List

class Payment(object):
	def markSuccess(self, aTransactionId : str) -> None:
		self._transactionId = aTransactionId
		self._status = 'success'

	def markFailed(self) -> None:
		self._status = 'failed'

	def __init__(self):
		self._id : int = None
		self._type : str = None
		self._amount : int = None
		self._transactionId : str = None
		self._status : str = None
		self._createdAt : datetime = None
		self._order : Order = None
		"""# @AssociationMultiplicity 1"""

