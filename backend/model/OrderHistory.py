#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from datetime import datetime
from backend.model import Order
from backend.model import Staff
from typing import List

class OrderHistory(object):
	def __init__(self):
		self._id : int = None
		self._fromStatus : str = None
		self._toStatus : str = None
		self._note : str = None
		self._changedAt : datetime = None
		self._order : Order = None
		"""# @AssociationMultiplicity 1"""
		self._changedBy : Staff = None
		"""# @AssociationMultiplicity 0..1"""

