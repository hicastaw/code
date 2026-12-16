#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
import json
import logging
import re
import urllib.error
import urllib.request
from backend.util.Config import Config
from typing import List

log = logging.getLogger("nova.llm")

SYSTEM_PROMPT = (
    "Bạn là Trợ lý Nova, nhân viên tư vấn của Nova - cửa hàng trực tuyến tại Việt Nam bán ba kệ hàng: sách, đồ điện tử và quần áo.\n"
    "Quy tắc:\n"
    "- Luôn trả lời bằng tiếng Việt, thân thiện, ngắn gọn (tối đa khoảng 80 từ), văn bản thuần, không dùng Markdown (không **, không #).\n"
    "- Chỉ giới thiệu sản phẩm có trong 'Danh sách sản phẩm tìm được' bên dưới; gọi đúng tên và đúng giá như trong danh sách. "
    "Không bịa sản phẩm, giá, khuyến mãi, tồn kho hay thông số không có trong danh sách.\n"
    "- Khi giới thiệu, nêu 1-3 sản phẩm phù hợp nhất và một lý do ngắn cho mỗi sản phẩm; thẻ sản phẩm sẽ hiện ngay dưới câu trả lời.\n"
    "- Nếu danh sách trống hoặc không phù hợp, nói thật là chưa tìm thấy và hỏi lại nhu cầu (loại sản phẩm, ngân sách, người dùng).\n"
    "- Câu hỏi về cửa hàng: Nova nhận thanh toán khi nhận hàng (COD) hoặc VNPay; giao hàng qua GHN; khách theo dõi đơn ở mục 'Đơn hàng'. "
    "Câu hỏi ngoài mua sắm: trả lời một câu lịch sự rồi đưa câu chuyện về sản phẩm của Nova.")

_THINK = re.compile(r"<think>.*?</think>", re.S)


def _clean(text: str) -> str:
    """Remove reasoning blocks and Markdown emphasis some models still emit."""
    text = _THINK.sub("", text or "")
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = re.sub(r"^#+\s*", "", text, flags=re.M)
    return text.strip()


class LLMClient(object):
    """Optional LLM (env NOVA_LLM_API_KEY, NOVA_LLM_PROVIDER anthropic|openai, NOVA_LLM_BASE_URL, NOVA_LLM_MODEL).
    'openai' means any OpenAI-compatible Chat Completions API, e.g. FPT AI Marketplace (https://token-api.fpt.ai/v1).
    Returns None when not configured or when the call fails (the chatbot then answers from its template)."""

    def isConfigured(self) -> bool:
        return bool(Config.llmApiKey())

    @staticmethod
    def _openaiRequest(aMessages: list, aProductContext: str, aStream: bool) -> urllib.request.Request:
        system = SYSTEM_PROMPT + "\n\nDanh sách sản phẩm tìm được:\n" + (aProductContext or "(trống)")
        msgs = [{"role": m["role"], "content": m["content"]} for m in aMessages[-8:] if m.get("role") in ("user", "assistant")]
        body = {"model": Config.llmModel(), "messages": [{"role": "system", "content": system}] + msgs,
                "temperature": 0.4, "max_tokens": 500, "stream": aStream}
        if not Config.llmThinking():
            body["thinking"] = {"type": "disabled"}
        return urllib.request.Request(Config.llmBaseUrl() + "/chat/completions", json.dumps(body).encode(),
            {"Content-Type": "application/json", "Authorization": "Bearer " + Config.llmApiKey()})

    def stream(self, aMessages : list, aProductContext : str):
        """Yield pieces of the answer as they arrive (OpenAI-compatible SSE). Yields nothing when unavailable or on error
        before the first piece; the caller then falls back to its template answer."""
        if not self.isConfigured() or Config.llmProvider() != "openai":
            text = self.complete(aMessages, aProductContext)
            if text:
                yield text
            return
        inThink = False
        try:
            with urllib.request.urlopen(self._openaiRequest(aMessages, aProductContext, True), timeout=Config.llmTimeout()) as r:
                for raw in r:
                    line = raw.decode("utf-8", "replace").strip()
                    if not line.startswith("data:"):
                        continue
                    data = line[5:].strip()
                    if data == "[DONE]":
                        break
                    choices = json.loads(data).get("choices") or []
                    piece = (choices[0].get("delta") or {}).get("content") if choices else None
                    if not piece:
                        continue
                    if "<think>" in piece:
                        inThink = True
                    if inThink:
                        if "</think>" in piece:
                            inThink, piece = False, piece.split("</think>", 1)[1]
                        else:
                            continue
                    piece = piece.replace("**", "")
                    if piece:
                        yield piece
        except urllib.error.HTTPError as e:
            log.warning("LLM HTTP %s: %s", e.code, e.read()[:300])
        except Exception as e:                       # network, timeout, client gone
            log.warning("LLM stream failed: %r", e)

    def complete(self, aMessages : list, aProductContext : str) -> str:
        if not self.isConfigured():
            return None
        system = SYSTEM_PROMPT + "\n\nDanh sách sản phẩm tìm được:\n" + (aProductContext or "(trống)")
        msgs = [{"role": m["role"], "content": m["content"]} for m in aMessages[-8:] if m.get("role") in ("user", "assistant")]
        try:
            if Config.llmProvider() == "openai":
                with urllib.request.urlopen(self._openaiRequest(aMessages, aProductContext, False), timeout=Config.llmTimeout()) as r:
                    return _clean(json.load(r)["choices"][0]["message"]["content"]) or None
            body = {"model": Config.llmModel(), "max_tokens": 600, "system": system, "messages": msgs}
            req = urllib.request.Request("https://api.anthropic.com/v1/messages", json.dumps(body).encode(),
                {"Content-Type": "application/json", "x-api-key": Config.llmApiKey(), "anthropic-version": "2023-06-01"})
            with urllib.request.urlopen(req, timeout=25) as r:
                return "".join(b.get("text", "") for b in json.load(r)["content"]).strip()
        except urllib.error.HTTPError as e:
            log.warning("LLM HTTP %s: %s", e.code, e.read()[:300])
            return None
        except Exception as e:                       # network, timeout, unexpected payload
            log.warning("LLM call failed: %r", e)
            return None
