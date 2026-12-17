import json
import logging
from abc import ABC, abstractmethod
from typing import Any

import httpx

from app.core.config import get_settings

logger = logging.getLogger(__name__)


class LLMProvider(ABC):
    provider_name: str
    model_name: str

    @abstractmethod
    async def generate_json(self, system_prompt: str, user_prompt: str) -> dict[str, Any]:
        """Return a parsed JSON object from the LLM provider."""


class GeminiLLMProvider(LLMProvider):
    provider_name = "gemini"

    def __init__(self, api_key: str, model_name: str) -> None:
        self._api_key = api_key
        self.model_name = model_name

    async def generate_json(self, system_prompt: str, user_prompt: str) -> dict[str, Any]:
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{self.model_name}:generateContent"
        )
        payload = {
            "systemInstruction": {"parts": [{"text": system_prompt}]},
            "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
            "generationConfig": {
                "temperature": 0.4,
                "responseMimeType": "application/json",
            },
        }
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                url,
                headers={"x-goog-api-key": self._api_key},
                json=payload,
            )
            response.raise_for_status()
            body = response.json()

        text = (
            body.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "")
        )
        if not text:
            raise ValueError("Gemini returned an empty response body.")
        return json.loads(text)


class OpenAILLMProvider(LLMProvider):
    """Modular adapter ready for future OpenAI configuration."""

    provider_name = "openai"

    def __init__(self, api_key: str, model_name: str) -> None:
        self._api_key = api_key
        self.model_name = model_name

    async def generate_json(self, system_prompt: str, user_prompt: str) -> dict[str, Any]:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {self._api_key}"},
                json={
                    "model": self.model_name,
                    "response_format": {"type": "json_object"},
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                },
            )
            response.raise_for_status()
            body = response.json()
        content = body["choices"][0]["message"]["content"]
        return json.loads(content)


def get_llm_provider() -> LLMProvider | None:
    """Return configured external LLM provider, or None when no API key is set."""
    settings = get_settings()
    if settings.llm_provider == "gemini" and settings.gemini_api_key.strip():
        return GeminiLLMProvider(
            api_key=settings.gemini_api_key.strip(),
            model_name=settings.llm_model,
        )
    if settings.llm_provider == "openai" and settings.openai_api_key.strip():
        return OpenAILLMProvider(
            api_key=settings.openai_api_key.strip(),
            model_name=settings.llm_model,
        )
    return None
