import logging
import re
import uuid
from pathlib import Path
from typing import Annotated
from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    Query,
    UploadFile,
    status,
)
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser
from app.core.config import settings
from app.core.database import get_db
from app.models.collection import Collection
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.models.user import User
from app.rag.embeddings import generate_embeddings
from app.rag.generator import generate_document_summary
from app.schemas.document import (
    DocumentFileType,
    DocumentListResponse,
    DocumentResponse,
    DocumentStatus,
    DocumentSummaryResponse,
)
from app.services.document_processor import chunk_pages, extract_text_from_file

router = APIRouter(tags=["documents"])
logger = logging.getLogger(__name__)

ALLOWED_EXTENSIONS = {"pdf", "docx", "txt"}


def _get_owned_document(
    db: Session,
    document_id: UUID,
    current_user: User,
) -> Document:
    document = db.scalar(
        select(Document).where(
            Document.id == document_id,
            Document.user_id == current_user.id,
        )
    )
    if document is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        )
    return document


@router.post("/upload", response_model=DocumentResponse, status_code=201)
async def upload_document(
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
    file: UploadFile = File(...),
    collection_id: UUID | None = None,
) -> DocumentResponse:
    filename = file.filename or "document"
    extension = Path(filename).suffix.lower().lstrip(".")

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Upload a PDF, DOCX, or TXT file.",
        )

    contents = await file.read()
    max_size = settings.max_upload_size_mb * 1024 * 1024

    if len(contents) > max_size:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds the {settings.max_upload_size_mb} MB limit.",
        )

    if not contents:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File is empty.",
        )

    if collection_id is not None:
        collection = db.get(Collection, collection_id)
        if collection is None or collection.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Collection not found",
            )

    safe_name = re.sub(r"[^A-Za-z0-9._-]", "_", Path(filename).name) or "file"
    user_directory = Path(settings.upload_dir) / str(current_user.id)
    user_directory.mkdir(parents=True, exist_ok=True)
    stored_name = f"{uuid.uuid4().hex}_{safe_name}"
    file_path = user_directory / stored_name
    file_path.write_bytes(contents)

    document = Document(
        user_id=current_user.id,
        collection_id=collection_id,
        filename=filename,
        file_type=extension,
        file_size=len(contents),
        storage_path=str(file_path),
        page_count=None,
        chunk_count=0,
        status="processing",
        error_message=None,
    )
    db.add(document)
    db.commit()
    db.refresh(document)

    try:
        pages = extract_text_from_file(str(file_path), extension)
        page_count = len(pages) if extension == "pdf" else 1
        chunks = chunk_pages(
            pages,
            settings.chunk_size,
            settings.chunk_overlap,
        )

        if chunks:
            embeddings = generate_embeddings(
                [chunk["content"] for chunk in chunks]
            )
            if len(embeddings) != len(chunks):
                raise ValueError("Embedding count does not match chunk count.")

            db.add_all(
                [
                    DocumentChunk(
                        document_id=document.id,
                        user_id=current_user.id,
                        chunk_index=chunk["chunk_index"],
                        content=chunk["content"],
                        page_number=chunk["page_number"],
                        embedding=embedding,
                    )
                    for chunk, embedding in zip(chunks, embeddings)
                ]
            )

        document.page_count = page_count
        document.chunk_count = len(chunks)
        document.status = "ready"
        document.error_message = None
        db.commit()
        db.refresh(document)
    except Exception as exc:
        logger.exception("Document processing failed for %s", document.id)
        document.status = "failed"
        document.error_message = str(exc)[:1000] or "Document processing failed."
        db.commit()
        db.refresh(document)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Document processing failed.",
        ) from exc

    return DocumentResponse.model_validate(document)


@router.get("", response_model=DocumentListResponse)
def list_documents(
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
    search: str | None = Query(default=None),
    file_type: DocumentFileType | None = Query(default=None),
    status: DocumentStatus | None = Query(default=None),
    collection_id: UUID | None = Query(default=None),
) -> DocumentListResponse:
    conditions = [Document.user_id == current_user.id]

    if search:
        conditions.append(Document.filename.ilike(f"%{search}%"))
    if file_type:
        conditions.append(Document.file_type == file_type)
    if status:
        conditions.append(Document.status == status)
    if collection_id is not None:
        conditions.append(Document.collection_id == collection_id)

    documents = db.scalars(
        select(Document)
        .where(*conditions)
        .order_by(Document.created_at.desc())
    ).all()
    total = db.scalar(
        select(func.count()).select_from(Document).where(*conditions)
    ) or 0

    return DocumentListResponse(
        items=[DocumentResponse.model_validate(document) for document in documents],
        total=total,
    )


@router.get("/{document_id}", response_model=DocumentResponse)
def get_document(
    document_id: UUID,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> DocumentResponse:
    document = _get_owned_document(db, document_id, current_user)
    return DocumentResponse.model_validate(document)


@router.post(
    "/{document_id}/summarize",
    response_model=DocumentSummaryResponse,
)
def summarize_document(
    document_id: UUID,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> DocumentSummaryResponse:
    document = _get_owned_document(db, document_id, current_user)

    if document.status != "ready":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Document must be ready before it can be summarized.",
        )

    chunks = db.scalars(
        select(DocumentChunk)
        .where(DocumentChunk.document_id == document.id)
        .order_by(DocumentChunk.chunk_index.asc())
    ).all()

    try:
        summary = generate_document_summary(
            document.filename,
            [chunk.content for chunk in chunks],
        )
    except Exception:
        logger.exception("Document summarization failed for %s", document.id)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Could not generate a summary. Check GEMINI_API_KEY "
                "and try again."
            ),
        )

    return DocumentSummaryResponse(
        document_id=document.id,
        filename=document.filename,
        summary=summary,
    )


@router.delete("/{document_id}", status_code=204)
def delete_document(
    document_id: UUID,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> None:
    document = _get_owned_document(db, document_id, current_user)
    storage_path = document.storage_path

    db.delete(document)
    db.commit()

    try:
        Path(storage_path).unlink(missing_ok=True)
    except OSError:
        logger.warning("Failed to remove stored file: %s", storage_path)