#!/usr/bin/python
# -*- coding: UTF-8 -*-
from __future__ import annotations
import io
import os
import socket
import numpy as np
from PIL import Image
from typing import List

HIST_MODEL = "colorhist-v1"
CNN_MODEL = "mobilenet_v2-imagenet1k"


class EmbeddingEncoder(object):
    """Image -> float32 vector. MobileNetV2 (torchvision, ImageNet weights, 1280-d) when torch and the weights are
    available, otherwise a 4x4x4 RGB colour histogram on a 2x2 grid (256-d). Set NOVA_EMBEDDING=histogram to force the fallback."""
    _loaded = False
    _net = None
    _name = HIST_MODEL
    _transform = None

    def _load(self) -> None:
        cls = EmbeddingEncoder
        if cls._loaded:
            return
        cls._loaded = True
        if os.environ.get("NOVA_EMBEDDING", "").lower() == "histogram":
            return
        old = socket.getdefaulttimeout()
        try:
            socket.setdefaulttimeout(30)
            import torch
            from torchvision import models, transforms
            weights = models.MobileNet_V2_Weights.IMAGENET1K_V1
            net = models.mobilenet_v2(weights=weights).eval()
            cls._net = torch.nn.Sequential(net.features, torch.nn.AdaptiveAvgPool2d(1), torch.nn.Flatten())
            cls._transform = transforms.Compose([
                transforms.Resize(256), transforms.CenterCrop(224), transforms.ToTensor(),
                transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])])
            cls._name = CNN_MODEL
        except Exception:
            cls._net, cls._name = None, HIST_MODEL
        finally:
            socket.setdefaulttimeout(old)

    def modelName(self) -> str:
        self._load()
        return EmbeddingEncoder._name

    def encode(self, aImage : bytes) -> bytes:
        self._load()
        img = Image.open(io.BytesIO(aImage)).convert("RGB")
        if EmbeddingEncoder._net is not None:
            import torch
            with torch.no_grad():
                v = EmbeddingEncoder._net(EmbeddingEncoder._transform(img).unsqueeze(0))[0].numpy()
        else:
            v = self._histogram(img)
        v = v.astype(np.float32)
        n = np.linalg.norm(v)
        return (v / n if n > 0 else v).tobytes()

    @staticmethod
    def _histogram(img) -> np.ndarray:
        a = np.asarray(img.resize((64, 64)), dtype=np.int32) // 64          # 4 levels per channel
        code = a[..., 0] * 16 + a[..., 1] * 4 + a[..., 2]
        parts = []
        for (y, x) in ((0, 0), (0, 32), (32, 0), (32, 32)):
            parts.append(np.bincount(code[y:y + 32, x:x + 32].ravel(), minlength=64).astype(np.float32))
        return np.concatenate(parts)

    @staticmethod
    def toArray(aVector : bytes) -> np.ndarray:
        return np.frombuffer(aVector, dtype=np.float32)
