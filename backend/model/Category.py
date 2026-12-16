#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from typing import List

class Category(object):
	def __init__(self):
		self._id : int = None
		self._name : str = None
		self._description : str = None
		self._shelf : str = None

