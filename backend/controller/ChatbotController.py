#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
import json
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from backend.ai.ChatbotService import ChatbotService
from backend.controller.deps import get_con
from backend.util.Schemas import ChatBody, Schemas


class ChatbotController(object):
    def __init__(self, con=None):
        self._service = ChatbotService(con)

    def chat(self, aMessages : list) -> dict:
        r = self._service.reply(aMessages)
        return {"reply": r["reply"], "products": [Schemas.product(p) for p in r["products"]]}


    def chatStream(self, aMessages : list):
        """NDJSON lines: {"type":"products","products":[...]}, then {"type":"delta","text":...} pieces, then {"type":"done"}.
        Database work happens here, before streaming starts; the generator only talks to the LLM."""
        products, pieces = self._service.replyStream(aMessages)
        head = json.dumps({"type": "products", "products": [Schemas.product(p) for p in products]}, ensure_ascii=False)

        def lines():
            yield head + "\n"
            for piece in pieces:
                yield json.dumps({"type": "delta", "text": piece}, ensure_ascii=False) + "\n"
            yield '{"type":"done"}\n'
        return lines()


router = APIRouter(prefix="/chat", tags=["chatbot"])


@router.post("")
def chat(body: ChatBody, con=Depends(get_con)):
    return ChatbotController(con).chat([m.model_dump() for m in body.messages])


@router.post("/stream")
def chat_stream(body: ChatBody, con=Depends(get_con)):
    lines = ChatbotController(con).chatStream([m.model_dump() for m in body.messages])
    return StreamingResponse(lines, media_type="application/x-ndjson", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
