#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Order
from backend.model import Product
from typing import List

class OrderItem(object):
	def getSubtotal(self) -> int:
		return self._unitPrice * self._quantity

	def __init__(self):
		self._id : int = None
		self._quantity : int = None
		self._unitPrice : int = None
		self._order : Order = None
		"""# @AssociationMultiplicity 1"""
		self._product : Product = None
		"""# @AssociationMultiplicity 1"""

