#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from datetime import datetime
from backend.model import Order
from typing import List

class Shipment(object):
	def updateTrackingCode(self, aTrackingCode : str) -> None:
		self._trackingCode = aTrackingCode

	def __init__(self):
		self._id : int = None
		self._trackingCode : str = None
		self._weight : float = None
		self._codAmount : int = None
		self._status : str = None
		self._handedOverAt : datetime = None
		self._order : Order = None
		"""# @AssociationMultiplicity 1"""

