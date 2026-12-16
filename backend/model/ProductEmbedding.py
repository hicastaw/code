#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from datetime import datetime
from backend.model import Product
from typing import List

class ProductEmbedding(object):
	def __init__(self):
		self._id : int = None
		self._modality : str = None
		self._vector : bytes = None
		self._modelName : str = None
		self._createdAt : datetime = None
		self._product : Product = None
		"""# @AssociationMultiplicity 1"""

