#!/usr/bin/python
# -*- coding: UTF-8 -*-
"""Text helpers shared by DAO and AI packages (hand-written)."""
from __future__ import annotations
import re
import unicodedata


def normalize(text: str) -> str:
    """Lower-case, strip Vietnamese diacritics (đ -> d) and punctuation."""
    if not text:
        return ""
    t = unicodedata.normalize("NFD", text.lower().replace("đ", "d").replace("Đ", "d"))
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", t).strip()


def tokens(text: str) -> list:
    return [w for w in normalize(text).split() if w]
