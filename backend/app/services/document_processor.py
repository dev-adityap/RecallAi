import re
from pathlib import Path

import pymupdf as fitz

_CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_BOUNDARY = re.compile(r"\n\n|\n|[.!?](?=\s)| ")


def extract_text_from_file(file_path: str, file_type: str) -> list[dict]:
    normalized_type = file_type.lower().lstrip(".")

    if normalized_type == "pdf":
        pages: list[dict] = []
        document = fitz.open(file_path)
        try:
            for page_number, page in enumerate(document, start=1):
                pages.append(
                    {
                        "page_number": page_number,
                        "text": page.get_text(),
                    }
                )
        finally:
            document.close()
        return pages

    if normalized_type == "docx":
        from docx import Document

        document = Document(file_path)
        return [
            {"page_number": None, "text": paragraph.text}
            for paragraph in document.paragraphs
        ]

    if normalized_type == "txt":
        try:
            with open(file_path, "r", encoding="utf-8") as handle:
                text = handle.read()
        except UnicodeDecodeError:
            with open(
                file_path,
                "r",
                encoding="utf-8",
                errors="replace",
            ) as handle:
                text = handle.read()
        return [{"page_number": None, "text": text}]

    raise ValueError(f"Unsupported file type: {file_type}")


def clean_text(text: str) -> str:
    text = _CONTROL_CHARS.sub("", text)
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r" *\n *", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def _split_text(text: str, chunk_size: int, chunk_overlap: int) -> list[str]:
    if chunk_size <= 0:
        return [text]

    overlap = max(0, min(chunk_overlap, chunk_size - 1))

    if len(text) <= chunk_size:
        return [text]

    chunks: list[str] = []
    start = 0

    while start < len(text):
        end = min(start + chunk_size, len(text))

        if end < len(text):
            window = text[start:end]
            matches = list(_BOUNDARY.finditer(window))
            if matches:
                boundary = matches[-1].end()
                if boundary >= chunk_size * 0.5:
                    end = start + boundary

        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)

        if end >= len(text):
            break

        start = max(end - overlap, start + 1)

    return chunks


def chunk_pages(
    pages: list[dict],
    chunk_size: int,
    chunk_overlap: int,
) -> list[dict]:
    chunks: list[dict] = []
    chunk_index = 0

    for page in pages:
        text = clean_text(str(page.get("text") or ""))
        if not text:
            continue

        for content in _split_text(text, chunk_size, chunk_overlap):
            chunks.append(
                {
                    "chunk_index": chunk_index,
                    "content": content,
                    "page_number": page.get("page_number"),
                }
            )
            chunk_index += 1

    return chunks