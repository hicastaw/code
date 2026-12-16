#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from datetime import datetime
from backend.model import Staff
from backend.model import Product
from typing import List

class StockRecord(object):
	def __init__(self):
		self._id : int = None
		self._type : str = None
		self._quantity : int = None
		self._reason : str = None
		self._createdAt : datetime = None
		self._createdBy : Staff = None
		"""# @AssociationMultiplicity 0..1"""
		self._product : Product = None
		"""# @AssociationMultiplicity 1"""

