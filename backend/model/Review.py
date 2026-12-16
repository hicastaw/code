#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from datetime import datetime
from backend.model import OrderItem
from typing import List

class Review(object):
	def __init__(self):
		self._id : int = None
		self._rating : int = None
		self._comment : str = None
		self._createdAt : datetime = None
		self._orderItem : OrderItem = None
		"""# @AssociationMultiplicity 1"""

