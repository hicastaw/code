#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from abc import ABC
from typing import List

class User(ABC):
	def __init__(self):
		self._id : int = None
		self._username : str = None
		self._password : str = None
		self._fullName : str = None
		self._email : str = None
		self._phone : str = None
		self._status : str = None

