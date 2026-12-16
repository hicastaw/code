#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from typing import Optional
from fastapi import APIRouter, Depends
from backend.service.StaffService import StaffService
from backend.controller.deps import get_con, require
from backend.util.Schemas import Schemas, StaffBody


class StaffController(object):
    def __init__(self, con=None):
        self._service = StaffService(con)

    def list(self, aName : str = None, aRole : str = None) -> list:
        return [Schemas.staff(s) for s in self._service.getStaffList(aName, aRole)]

    def create(self, aBody : StaffBody) -> dict:
        return Schemas.staff(self._service.addStaff(aBody.model_dump()))

    def update(self, aId : int, aBody : StaffBody) -> dict:
        return Schemas.staff(self._service.updateStaff(aId, aBody.model_dump()))

    def lock(self, aId : int, aActorId : int) -> dict:
        return Schemas.staff(self._service.lockStaff(aId, aActorId))

    def unlock(self, aId : int) -> dict:
        return Schemas.staff(self._service.unlockStaff(aId))


router = APIRouter(prefix="/admin/staff", tags=["admin"])
admin = require("administrator")


@router.get("")
def list_staff(q: Optional[str] = None, role: Optional[str] = None, user=Depends(admin), con=Depends(get_con)):
    return StaffController(con).list(q, role)


@router.post("")
def create(body: StaffBody, user=Depends(admin), con=Depends(get_con)):
    return StaffController(con).create(body)


@router.put("/{staff_id}")
def update(staff_id: int, body: StaffBody, user=Depends(admin), con=Depends(get_con)):
    return StaffController(con).update(staff_id, body)


@router.post("/{staff_id}/lock")
def lock(staff_id: int, user=Depends(admin), con=Depends(get_con)):
    return StaffController(con).lock(staff_id, user._id)


@router.post("/{staff_id}/unlock")
def unlock(staff_id: int, user=Depends(admin), con=Depends(get_con)):
    return StaffController(con).unlock(staff_id)
