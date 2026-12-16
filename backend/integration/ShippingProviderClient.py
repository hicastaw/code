#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
import secrets
from backend.model import Order
from typing import List


class ShippingProviderClient(object):
    """GHN (Giao Hang Nhanh) sandbox stub: no network call, only generates a tracking code."""

    def createShipment(self, aOrder : Order, aWeight : float) -> str:
        return "GHN" + "".join(secrets.choice("0123456789") for _ in range(9)) + "VN"

    def simulateDeliveryCallback(self, aTrackingCode : str) -> str:
        """Sandbox stand-in for the GHN 'delivered' webhook."""
        return "delivered"

    def getStatus(self, aTrackingCode : str) -> str:
        return "handed_over"
