from google import genai
from google.genai import types

from app.core.config import settings

_SYSTEM_INSTRUCTION = (
    "You are RecallAI, a grounded assistant answering questions about a user's "
    "uploaded documents. Use only the document excerpts provided in the user "
    "turn. Do not use outside knowledge, and do not invent facts, quotes, or "
    "citations. If the excerpts do not contain enough information to answer, "
    "state clearly that the uploaded documents do not cover the question. "
    "Otherwise, answer clearly, structuredly, and concisely."
)

_client: genai.Client | None = None


def _get_client() -> genai.Client:
    global _client

    if not settings.gemini_api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is not set. Add it to backend/.env and restart "
            "the backend."
        )

    if _client is None:
        _client = genai.Client(api_key=settings.gemini_api_key)

    return _client


def _format_history(history: list[dict] | None) -> str:
    if not history:
        return "(no prior conversation)"

    lines: list[str] = []
    for turn in history[-6:]:
        role = str(turn.get("role", "user")).lower()
        content = str(turn.get("content", "")).strip()
        if role not in {"user", "assistant"} or not content:
            continue
        lines.append(f"{role.capitalize()}: {content}")

    return "\n".join(lines) if lines else "(no prior conversation)"


def _build_prompt(
    query: str,
    chunks: list[dict],
    history: list[dict] | None,
) -> str:
    excerpts = "\n\n".join(
        (
            f"[Source {index} | {chunk['filename']} | "
            f"p. {chunk['page_number']}]\n{chunk['content']}"
            if chunk.get("page_number") is not None
            else f"[Source {index} | {chunk['filename']} | no page]\n{chunk['content']}"
        )
        for index, chunk in enumerate(chunks, start=1)
    )

    return (
        "You are answering a question using only the retrieved document "
        "excerpts below.\n\n"
        f"Retrieved excerpts:\n{excerpts}\n\n"
        f"Conversation context:\n{_format_history(history)}\n\n"
        f"Question:\n{query}\n\n"
        "Answer using only the excerpts. If they do not contain enough "
        "information, say that the uploaded documents do not cover the "
        "question. Do not invent information or citations."
    )


def generate_rag_answer(
    query: str,
    chunks: list[dict],
    history: list[dict] | None = None,
) -> str:
    if not chunks:
        return (
            "No relevant information was found in your uploaded documents. "
            "Try rephrasing your question or upload additional documents."
        )

    response = _get_client().models.generate_content(
        model=settings.gemini_model,
        contents=_build_prompt(query, chunks, history),
        config=types.GenerateContentConfig(system_instruction=_SYSTEM_INSTRUCTION),
    )
    answer = (response.text or "").strip()

    if not answer:
        raise RuntimeError("Gemini returned an empty response.")

    return answer


_SUMMARY_SYSTEM_INSTRUCTION = (
    "You are RecallAI's document summarizer. Using only the document text "
    "provided in the user turn, produce a crisp, structured summary. Include "
    "a 2-3 sentence overview, 3-5 key bullet takeaways, and the notable "
    "terms or topics covered. Do not invent information or use outside "
    "knowledge."
)

_SUMMARY_SOURCE_LIMIT = 15_000


def _build_summary_prompt(filename: str, chunks: list[str]) -> str:
    parts: list[str] = []
    used = 0

    for chunk in chunks:
        if used >= _SUMMARY_SOURCE_LIMIT:
            break

        content = chunk.strip()
        if not content:
            continue

        remaining = _SUMMARY_SOURCE_LIMIT - used
        if len(content) > remaining:
            parts.append(content[:remaining])
            used = _SUMMARY_SOURCE_LIMIT
            break

        parts.append(content)
        used += len(content) + 2

    separator = chr(10) * 2
    source = separator.join(parts)

    return (
        f"Summarize the document '{filename}' using only the document text "
        f"below.{separator}Document text:{separator}{source}{separator}"
        "Return a structured summary with exactly these sections:\n"
        "Overview: 2-3 sentences.\n"
        "Key takeaways:\n"
        "- ...\n"
        "- ...\n"
        "- ...\n"
        "- ...\n"
        "- ...\n"
        "Notable terms/topics: ...\n\n"
        "Do not use outside knowledge or invent details."
    )


def generate_document_summary(
    filename: str,
    chunks: list[str],
) -> str:
    if not chunks or not any(chunk.strip() for chunk in chunks):
        return (
            "This document does not contain any extractable text to summarize."
        )

    response = _get_client().models.generate_content(
        model=settings.gemini_model,
        contents=_build_summary_prompt(filename, chunks),
        config=types.GenerateContentConfig(
            system_instruction=_SUMMARY_SYSTEM_INSTRUCTION
        ),
    )
    summary = (response.text or "").strip()

    if not summary:
        raise RuntimeError("Gemini returned an empty summary.")

    return summary