#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from typing import List
import sqlite3
from datetime import datetime
from backend.util.Config import Config


class Database(object):
    """SQLite connection factory and date helpers."""

    def __init__(self, path: str = None):
        self._path = path or Config.dbPath()

    def connect(self) -> sqlite3.Connection:
        con = sqlite3.connect(self._path, check_same_thread=False, timeout=15)
        con.row_factory = sqlite3.Row
        con.execute("PRAGMA foreign_keys = ON")
        return con

    @staticmethod
    def open(path: str = None) -> sqlite3.Connection:
        return Database(path).connect()

    @staticmethod
    def now() -> str:
        return datetime.now().isoformat(timespec="seconds")

    @staticmethod
    def parseDate(value) -> datetime:
        if value is None or value == "":
            return None
        if isinstance(value, datetime):
            return value
        try:
            return datetime.fromisoformat(str(value))
        except ValueError:
            return None

    @staticmethod
    def formatDate(value) -> str:
        if value is None:
            return None
        if isinstance(value, datetime):
            return value.isoformat(timespec="seconds")
        return str(value)
