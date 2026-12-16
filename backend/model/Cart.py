#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from datetime import datetime
from backend.model import Customer
from typing import List

class Cart(object):
	def getSubtotal(self) -> int:
		return sum(i.getSubtotal() for i in self._items)

	def clearCart(self) -> None:
		self._items = []

	def __init__(self):
		self._id : int = None
		self._createdAt : datetime = None
		self._updatedAt : datetime = None
		self._customer : Customer = None
		"""# @AssociationMultiplicity 1"""
		self._items = []
		"""# @AssociationMultiplicity 0..*
		# @AssociationKind Composition"""

