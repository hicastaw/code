#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from datetime import datetime
from abc import ABC
from backend.model import Category
from typing import List

class Product(ABC):
	def checkStock(self, aQuantity : int) -> bool:
		return aQuantity > 0 and (self._stockQuantity - self._reservedQuantity) >= aQuantity

	def reserveStock(self, aQuantity : int) -> bool:
		if not self.checkStock(aQuantity):
			return False
		self._reservedQuantity += aQuantity
		return True

	def releaseStock(self, aQuantity : int) -> None:
		self._reservedQuantity = max(0, self._reservedQuantity - aQuantity)

	def deductStock(self, aQuantity : int) -> None:
		self._reservedQuantity = max(0, self._reservedQuantity - aQuantity)
		self._stockQuantity = max(0, self._stockQuantity - aQuantity)

	def __init__(self):
		self._id : int = None
		self._sku : str = None
		self._name : str = None
		self._description : str = None
		self._color : str = None
		self._price : int = None
		self._stockQuantity : int = None
		self._reservedQuantity : int = None
		self._image : str = None
		self._status : str = None
		self._createdAt : datetime = None
		self._ratingAverage : float = 0.0  # derived attribute (/ratingAverage, /ratingCount, /soldCount in the design): not persisted, computed by ProductDAO from Review and OrderItem
		self._ratingCount : int = 0
		self._soldCount : int = 0
		self._category : Category = None
		"""# @AssociationMultiplicity 1"""

