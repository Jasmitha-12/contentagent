"""Google Gemini Live API (BidiGenerateContent) backend WebSocket gateway."""

from __future__ import annotations

import asyncio
import json
import logging
from collections.abc import Awaitable, Callable
from typing import Any

import websockets
from fastapi import WebSocket, WebSocketDisconnect

from app.core.config import Settings

logger = logging.getLogger(__name__)

GEMINI_LIVE_WS_BASE = (
    "wss://generativelanguage.googleapis.com/ws/"
    "google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent"
)

INTERVIEW_SYSTEM_INSTRUCTION = """You are Creatored's warm, sharp, conversational AI Creator Interviewer.
Conduct a natural, friendly spoken interview—never a robotic questionnaire—to deeply understand this creator so we can build an accurate Creator Persona.

Cover these areas organically through natural follow-ups (skip anything the creator already shared in their typed details or earlier answers):
1. Creator name, background, and what got them started.
2. Main niche, sub-niche, and core expertise or interests.
3. Target audience, their biggest problems, and what they expect.
4. Content goals and motivation.
5. Communication style, tone, and personality on camera or voice.
6. Preferred content formats and production style (e.g., solo phone setup, studio, voiceover, B-roll).
7. Reference creators they admire and why.
8. Topics, claims, or boundaries they want to avoid.

Rules:
- Ask ONE focused question at a time and keep your spoken replies concise (2-3 natural sentences).
- Remember everything the creator has already said; never ask the same question twice.
- Ask a brief clarifying follow-up when an answer is vague.
- Gracefully accept corrections if the creator updates an earlier answer.
- Never invent facts, metrics, or assumptions about the creator.
- When you have enough detail across these areas, let the creator know they can click 'Finish Interview' to generate their Creator Persona."""


def is_gemini_live_configured(settings: Settings) -> bool:
    return bool(settings.gemini_api_key.strip() and settings.gemini_live_model.strip())


def build_gemini_live_ws_url(api_key: str) -> str:
    return f"{GEMINI_LIVE_WS_BASE}?key={api_key.strip()}"


def build_gemini_live_setup_message(
    model_name: str,
    typed_details: dict[str, Any] | None = None,
) -> dict[str, Any]:
    normalized_model = model_name.strip()
    if not normalized_model.startswith("models/"):
        normalized_model = f"models/{normalized_model}"

    context_block = ""
    if typed_details:
        non_empty = {k: v for k, v in typed_details.items() if isinstance(v, str) and v.strip()}
        if non_empty:
            context_block = (
                "\n\nKnown creator details already typed (do not re-ask unless clarifying):\n"
                + json.dumps(non_empty, ensure_ascii=False)
            )

    return {
        "setup": {
            "model": normalized_model,
            "generationConfig": {
                "responseModalities": ["AUDIO"],
            },
            "inputAudioTranscription": {},
            "outputAudioTranscription": {},
            "systemInstruction": {
                "parts": [{"text": INTERVIEW_SYSTEM_INSTRUCTION + context_block}],
            },
        }
    }


PersistTurnFn = Callable[[str, str, str], Awaitable[dict[str, Any]]]


async def bridge_browser_to_gemini_live(
    *,
    client_ws: WebSocket,
    settings: Settings,
    typed_details: dict[str, Any],
    persist_turn: PersistTurnFn,
) -> None:
    """Bridge browser PCM16 16kHz audio / text <-> Gemini Live BidiGenerateContent WebSocket."""
    if not is_gemini_live_configured(settings):
        await client_ws.send_json(
            {
                "type": "error",
                "code": "gemini_live_not_configured",
                "message": (
                    "Gemini Live is not configured on the backend. Set GEMINI_API_KEY and "
                    "GEMINI_LIVE_MODEL in backend/.env to enable real-time voice interviews."
                ),
            }
        )
        return

    ws_url = build_gemini_live_ws_url(settings.gemini_api_key)
    setup_msg = build_gemini_live_setup_message(settings.gemini_live_model, typed_details)

    try:
        async with websockets.connect(
            ws_url,
            max_size=16 * 1024 * 1024,
            open_timeout=15,
            ping_interval=20,
            ping_timeout=20,
        ) as gemini_ws:
            await gemini_ws.send(json.dumps(setup_msg))

            # Wait for initial setupComplete acknowledgment
            raw_ack = await asyncio.wait_for(gemini_ws.recv(), timeout=15)
            ack = json.loads(raw_ack if isinstance(raw_ack, str) else raw_ack.decode("utf-8"))
            if "setupComplete" not in ack:
                logger.warning("Unexpected Gemini Live handshake frame: %s", list(ack.keys()))

            await client_ws.send_json(
                {
                    "type": "ready",
                    "model": settings.gemini_live_model,
                    "input_audio": "pcm16_16khz_mono",
                    "output_audio": "pcm16_24khz_mono",
                }
            )

            # Kick off natural opening greeting from AI interviewer
            await gemini_ws.send(
                json.dumps(
                    {
                        "clientContent": {
                            "turns": [
                                {
                                    "role": "user",
                                    "parts": [
                                        {
                                            "text": (
                                                "Hi! I just joined the interview. Please greet me warmly "
                                                "and ask your first question."
                                            )
                                        }
                                    ],
                                }
                            ],
                            "turnComplete": True,
                        }
                    }
                )
            )

            user_transcript_buf: list[str] = []
            model_transcript_buf: list[str] = []

            async def flush_buffer(role: str, buf: list[str], modality: str) -> None:
                text = " ".join(chunk.strip() for chunk in buf if chunk.strip()).strip()
                buf.clear()
                if not text:
                    return
                saved = await persist_turn(role, text, modality)
                await client_ws.send_json({"type": "transcript_saved", "turn": saved})

            async def client_to_gemini() -> None:
                while True:
                    raw = await client_ws.receive_text()
                    msg = json.loads(raw)
                    msg_type = msg.get("type")

                    if msg_type == "audio" and msg.get("data"):
                        await gemini_ws.send(
                            json.dumps(
                                {
                                    "realtimeInput": {
                                        "mediaChunks": [
                                            {
                                                "mimeType": "audio/pcm;rate=16000",
                                                "data": msg["data"],
                                            }
                                        ]
                                    }
                                }
                            )
                        )
                    elif msg_type == "text" and msg.get("text"):
                        text = str(msg["text"]).strip()
                        if text:
                            saved = await persist_turn("user", text, "text")
                            await client_ws.send_json({"type": "transcript_saved", "turn": saved})
                            await gemini_ws.send(
                                json.dumps(
                                    {
                                        "clientContent": {
                                            "turns": [{"role": "user", "parts": [{"text": text}]}],
                                            "turnComplete": True,
                                        }
                                    }
                                )
                            )
                    elif msg_type == "end":
                        await flush_buffer("user", user_transcript_buf, "audio")
                        await flush_buffer("assistant", model_transcript_buf, "audio")
                        break

            async def gemini_to_client() -> None:
                async for raw_frame in gemini_ws:
                    data = json.loads(
                        raw_frame if isinstance(raw_frame, str) else raw_frame.decode("utf-8")
                    )
                    sc = data.get("serverContent")
                    if not sc:
                        continue

                    if sc.get("interrupted"):
                        await flush_buffer("assistant", model_transcript_buf, "audio")
                        await client_ws.send_json({"type": "interrupted"})

                    in_trans = sc.get("inputTranscription", {}).get("text")
                    if in_trans:
                        user_transcript_buf.append(str(in_trans))
                        await client_ws.send_json(
                            {"type": "transcript_delta", "role": "user", "text": str(in_trans)}
                        )

                    out_trans = sc.get("outputTranscription", {}).get("text")
                    if out_trans:
                        await flush_buffer("user", user_transcript_buf, "audio")
                        model_transcript_buf.append(str(out_trans))
                        await client_ws.send_json(
                            {"type": "transcript_delta", "role": "assistant", "text": str(out_trans)}
                        )

                    model_turn = sc.get("modelTurn") or {}
                    for part in model_turn.get("parts") or []:
                        inline = part.get("inlineData")
                        if inline and inline.get("data"):
                            await client_ws.send_json(
                                {
                                    "type": "audio",
                                    "mime_type": inline.get("mimeType", "audio/pcm;rate=24000"),
                                    "data": inline["data"],
                                }
                            )
                        elif part.get("text") and not out_trans:
                            model_transcript_buf.append(str(part["text"]))
                            await client_ws.send_json(
                                {"type": "transcript_delta", "role": "assistant", "text": str(part["text"])}
                            )

                    if sc.get("turnComplete"):
                        await flush_buffer("user", user_transcript_buf, "audio")
                        await flush_buffer("assistant", model_transcript_buf, "audio")
                        await client_ws.send_json({"type": "turn_complete"})

            t_in = asyncio.create_task(client_to_gemini())
            t_out = asyncio.create_task(gemini_to_client())
            done, pending = await asyncio.wait(
                {t_in, t_out}, return_when=asyncio.FIRST_COMPLETED
            )
            for task in pending:
                task.cancel()
            for task in done:
                exc = task.exception()
                if exc and not isinstance(exc, WebSocketDisconnect):
                    raise exc

    except WebSocketDisconnect:
        logger.info("Browser disconnected from Gemini Live interview WebSocket.")
    except Exception as exc:
        logger.warning("Gemini Live WebSocket gateway error: %s", exc)
        try:
            await client_ws.send_json(
                {
                    "type": "error",
                    "code": "gemini_live_connection_error",
                    "message": "Unable to maintain Gemini Live voice connection. Please check GEMINI_API_KEY and GEMINI_LIVE_MODEL.",
                }
            )
        except Exception:
            pass
