#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
from typing import List
import os
from pathlib import Path


def _loadDotEnv(path: Path) -> None:
    """Read KEY=VALUE lines of code/.env into os.environ (real environment variables win). No extra dependency."""
    try:
        lines = path.read_text(encoding="utf-8").splitlines()
    except OSError:
        return
    for line in lines:
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key, value = key.strip().removeprefix("export ").strip(), value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        os.environ.setdefault(key, value)


_loadDotEnv(Path(__file__).resolve().parents[2] / ".env")


class Config(object):
    """Runtime configuration (hand-written). All values are read lazily from the environment so tests can override."""
    ROOT = Path(__file__).resolve().parents[2]          # code/

    @staticmethod
    def _env(name: str, default: str = "") -> str:
        return os.environ.get(name, default)

    @staticmethod
    def dbPath() -> str:
        return Config._env("NOVA_DB", str(Config.ROOT / "db" / "nova.db"))

    @staticmethod
    def imagesDir() -> str:
        return Config._env("NOVA_IMAGES_DIR", str(Config.ROOT / "data" / "catalog" / "images"))

    @staticmethod
    def catalogPath() -> str:
        return Config._env("NOVA_CATALOG", str(Config.ROOT / "data" / "catalog" / "products.json"))

    @staticmethod
    def uiDist() -> str:
        return str(Config.ROOT / "frontend" / "dist")

    @staticmethod
    def secret() -> str:
        return Config._env("NOVA_SECRET", "nova-dev-secret-change-me")

    @staticmethod
    def tokenTtlSeconds() -> int:
        return int(Config._env("NOVA_TOKEN_TTL", str(8 * 3600)))

    @staticmethod
    def passwordIterations() -> int:
        return 120000

    # --- VNPay -------------------------------------------------------------
    @staticmethod
    def vnpayTmnCode() -> str:
        return Config._env("NOVA_VNPAY_TMN_CODE")

    @staticmethod
    def vnpayHashSecret() -> str:
        return Config._env("NOVA_VNPAY_HASH_SECRET")

    @staticmethod
    def vnpayUrl() -> str:
        return Config._env("NOVA_VNPAY_URL", "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html")

    @staticmethod
    def publicUrl() -> str:
        return Config._env("NOVA_PUBLIC_URL", "http://localhost:8000").rstrip("/")

    @staticmethod
    def frontendUrl() -> str:
        """Base URL used for the redirect to /payment-result ('' = same origin)."""
        return Config._env("NOVA_FRONTEND_URL").rstrip("/")

    # --- LLM ---------------------------------------------------------------
    @staticmethod
    def llmApiKey() -> str:
        return Config._env("NOVA_LLM_API_KEY")

    @staticmethod
    def llmProvider() -> str:
        """anthropic, or openai = any OpenAI-compatible Chat Completions API (OpenAI, FPT AI Marketplace, ...).
        Default: openai when NOVA_LLM_BASE_URL is set, otherwise anthropic."""
        return Config._env("NOVA_LLM_PROVIDER", "openai" if Config._env("NOVA_LLM_BASE_URL") else "anthropic").lower()

    @staticmethod
    def llmBaseUrl() -> str:
        """Base URL of the OpenAI-compatible API, without /chat/completions."""
        return Config._env("NOVA_LLM_BASE_URL", "https://api.openai.com/v1").rstrip("/")

    @staticmethod
    def llmModel() -> str:
        p = Config.llmProvider()
        return Config._env("NOVA_LLM_MODEL", "gpt-4o-mini" if p == "openai" else "claude-haiku-4-5")

    @staticmethod
    def llmThinking() -> bool:
        """Reasoning models (e.g. DeepSeek on FPT) answer 2-3x faster with thinking off; NOVA_LLM_THINKING=on keeps it."""
        return Config._env("NOVA_LLM_THINKING", "off").lower() in ("on", "1", "true")

    @staticmethod
    def llmTimeout() -> int:
        return int(Config._env("NOVA_LLM_TIMEOUT", "45"))
