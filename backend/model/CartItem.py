#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from backend.model import Cart
from backend.model import Product
from datetime import datetime
from typing import List

class CartItem(object):
	def getSubtotal(self) -> int:
		return self._product._price * self._quantity

	def __init__(self):
		self._id : int = None
		self._quantity : int = None
		self._addedAt : datetime = None
		self._cart : Cart = None
		"""# @AssociationMultiplicity 1"""
		self._product : Product = None
		"""# @AssociationMultiplicity 1"""

