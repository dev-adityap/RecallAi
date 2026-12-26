from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict

DocumentFileType = Literal["pdf", "docx", "txt"]
DocumentStatus = Literal["pending", "processing", "ready", "failed"]


class DocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    filename: str
    file_type: DocumentFileType
    file_size: int
    page_count: int | None
    chunk_count: int
    status: DocumentStatus
    error_message: str | None
    collection_id: UUID | None
    created_at: datetime
    updated_at: datetime


class DocumentListResponse(BaseModel):
    items: list[DocumentResponse]
    total: int


class DocumentSummaryResponse(BaseModel):
    document_id: UUID
    filename: str
    summary: str