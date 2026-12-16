#!/usr/bin/python
# -*- coding: UTF-8 -*-
"""Nova FastAPI application (hand-written). Run from code/:  uvicorn backend.app:app --port 8000"""
from __future__ import annotations
from pathlib import Path
from fastapi import APIRouter, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException
from backend.controller import AuthController, CartController, ChatbotController, FulfilmentController, OrderController
from backend.controller import OrderProcessingController, PaymentController, ProductController, StaffController
from backend.controller import NotificationController
from backend.util.Config import Config
from backend.util.Schemas import NovaError

app = FastAPI(title="Nova API", version="4.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
                   allow_methods=["*"], allow_headers=["*"], allow_credentials=True)

@app.middleware("http")
async def tolerate_trailing_slash(request: Request, call_next):
    """The contract writes collection URLs with a trailing slash (GET /api/products/); routes are registered without."""
    p = request.scope["path"]
    if p.startswith("/api/") and len(p) > 5 and p.endswith("/"):
        request.scope["path"] = p.rstrip("/")
        request.scope["raw_path"] = request.scope["path"].encode()
    return await call_next(request)


api = APIRouter(prefix="/api")
for module in (AuthController, ProductController, ChatbotController, CartController, OrderController, PaymentController,
               OrderProcessingController, FulfilmentController, StaffController, NotificationController):
    api.include_router(module.router)
app.include_router(api)


def _err(status: int, code: str, message: str, details: dict = None) -> JSONResponse:
    return JSONResponse(status_code=status, content={"error": {"code": code, "message": message, "details": details or {}}})


@app.exception_handler(NovaError)
async def nova_error(_: Request, e: NovaError):
    return _err(e.status, e.code, e.message, e.details)


@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, e: RequestValidationError):
    fields = [".".join(str(x) for x in err["loc"][1:]) for err in e.errors()]
    return _err(422, "VALIDATION_ERROR", "Dữ liệu gửi lên không hợp lệ: " + ", ".join(f for f in fields if f), {"fields": fields})


@app.exception_handler(StarletteHTTPException)
async def http_error(request: Request, e: StarletteHTTPException):
    if e.status_code == 404:
        return _err(404, "NOT_FOUND", "Không tìm thấy tài nguyên.")
    return _err(e.status_code, "HTTP_ERROR", str(e.detail))


@app.get("/images/{path:path}")
def images(path: str):
    root = Path(Config.imagesDir()).resolve()
    f = (root / path).resolve()
    if root in f.parents and f.is_file():
        return FileResponse(f)
    return _err(404, "NOT_FOUND", "Không tìm thấy ảnh.")


@app.get("/{full_path:path}", include_in_schema=False)
def spa(full_path: str):
    """Serve the built UI (code/frontend/dist) with SPA fallback when it exists."""
    if full_path.startswith("api/"):
        return _err(404, "NOT_FOUND", "Không tìm thấy tài nguyên.")
    dist = Path(Config.uiDist())
    if not (dist / "index.html").is_file():
        return _err(404, "UI_NOT_BUILT", "Chưa build giao diện (code/frontend/dist). Chạy npm run ui:build trong code/.")
    f = (dist / full_path).resolve()
    if full_path and dist.resolve() in f.parents and f.is_file():
        return FileResponse(f)
    return FileResponse(dist / "index.html")
