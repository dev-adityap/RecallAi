from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.rag.embeddings import generate_query_embedding


def _normalize_document_ids(document_ids: list | None) -> list[UUID] | None:
    if not document_ids:
        return None

    normalized: list[UUID] = []
    for value in document_ids:
        if isinstance(value, UUID):
            normalized.append(value)
            continue
        try:
            normalized.append(UUID(str(value)))
        except (ValueError, TypeError) as exc:
            raise ValueError("document_ids must contain valid UUID values") from exc

    return normalized


def retrieve_relevant_chunks(
    db: Session,
    user_id: UUID,
    query: str,
    top_k: int | None = None,
    document_ids: list | None = None,
) -> list[dict]:
    if top_k is None:
        top_k = settings.rag_top_k
    if top_k <= 0:
        return []

    document_ids = _normalize_document_ids(document_ids)
    query_embedding = generate_query_embedding(query)
    distance = DocumentChunk.embedding.cosine_distance(query_embedding)

    statement = (
        select(DocumentChunk, Document.filename, distance.label("distance"))
        .join(Document, Document.id == DocumentChunk.document_id)
        .where(
            DocumentChunk.user_id == user_id,
            Document.status == "ready",
        )
        .order_by(distance.asc())
        .limit(top_k)
    )

    if document_ids:
        statement = statement.where(
            DocumentChunk.document_id.in_(document_ids)
        )

    results: list[dict] = []
    for row in db.execute(statement).all():
        chunk = row[0]
        similarity = 1.0 - float(row[2])
        if similarity < settings.rag_min_similarity:
            continue

        results.append(
            {
                "document_id": str(chunk.document_id),
                "filename": row[1],
                "page_number": chunk.page_number,
                "chunk_index": chunk.chunk_index,
                "content": chunk.content,
                "similarity": similarity,
            }
        )

    return results