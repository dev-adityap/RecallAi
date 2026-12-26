import logging
from datetime import datetime, timezone
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser
from app.core.database import get_db
from app.models.chat import ChatMessage, ChatSession
from app.models.user import User
from app.rag.generator import generate_rag_answer
from app.rag.retriever import retrieve_relevant_chunks
from app.schemas.chat import (
    ChatAskRequest,
    ChatAskResponse,
    ChatMessageResponse,
    ChatSessionResponse,
    CitationSchema,
)

router = APIRouter(tags=["chat"])
logger = logging.getLogger(__name__)


def _parse_uuid(value: int | str, field: str) -> UUID:
    try:
        return UUID(str(value))
    except (ValueError, TypeError, AttributeError) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"{field} must be a valid UUID.",
        ) from exc


def _get_owned_session(
    db: Session,
    session_id: UUID,
    current_user: User,
) -> ChatSession:
    session = db.scalar(
        select(ChatSession).where(
            ChatSession.id == session_id,
            ChatSession.user_id == current_user.id,
        )
    )
    if session is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat session not found",
        )
    return session


@router.post("", response_model=ChatAskResponse)
def ask_chat(
    payload: ChatAskRequest,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> ChatAskResponse:
    question = payload.question.strip()

    if payload.session_id is None:
        session = ChatSession(
            user_id=current_user.id,
            title=question[:50],
        )
        db.add(session)
        db.flush()
    else:
        session = _get_owned_session(
            db,
            _parse_uuid(payload.session_id, "session_id"),
            current_user,
        )

    history_rows = db.scalars(
        select(ChatMessage)
        .where(ChatMessage.session_id == session.id)
        .order_by(ChatMessage.created_at.desc(), ChatMessage.id.desc())
        .limit(6)
    ).all()
    history = [
        {"role": message.role, "content": message.content}
        for message in reversed(history_rows)
    ]

    document_ids = [
        _parse_uuid(value, "document_ids")
        for value in (payload.document_ids or [])
    ]
    chunks = retrieve_relevant_chunks(
        db,
        current_user.id,
        question,
        document_ids=document_ids or None,
    )

    citations: list[CitationSchema] = []
    if chunks:
        try:
            answer = generate_rag_answer(question, chunks, history)
        except Exception:
            logger.exception("Gemini answer generation failed")
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=(
                    "Could not generate an answer. Check GEMINI_API_KEY "
                    "and try again."
                ),
            )

        citations = [
            CitationSchema(
                document_id=chunk["document_id"],
                filename=chunk["filename"],
                page_number=chunk["page_number"],
                excerpt=chunk["content"][:220],
                similarity=float(chunk["similarity"]),
            )
            for chunk in chunks
        ]
    else:
        answer = (
            "No relevant information was found in your uploaded documents. "
            "Try rephrasing your question or upload additional documents."
        )

    user_message = ChatMessage(
        session_id=session.id,
        role="user",
        content=question,
        citations=None,
    )
    assistant_message = ChatMessage(
        session_id=session.id,
        role="assistant",
        content=answer,
        citations=[
            citation.model_dump(mode="json") for citation in citations
        ],
    )

    db.add_all([user_message, assistant_message])
    session.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user_message)
    db.refresh(assistant_message)
    db.refresh(session)

    return ChatAskResponse(
        session_id=session.id,
        user_message=ChatMessageResponse.model_validate(user_message),
        assistant_message=ChatMessageResponse.model_validate(
            assistant_message
        ),
    )


@router.get("/sessions", response_model=list[ChatSessionResponse])
def list_sessions(
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> list[ChatSessionResponse]:
    sessions = db.scalars(
        select(ChatSession)
        .where(ChatSession.user_id == current_user.id)
        .order_by(ChatSession.updated_at.desc())
    ).all()

    responses: list[ChatSessionResponse] = []
    for session in sessions:
        message_count = (
            db.scalar(
                select(func.count())
                .select_from(ChatMessage)
                .where(ChatMessage.session_id == session.id)
            )
            or 0
        )
        responses.append(
            ChatSessionResponse(
                id=session.id,
                title=session.title,
                created_at=session.created_at,
                updated_at=session.updated_at,
                message_count=message_count,
            )
        )

    return responses


@router.get(
    "/sessions/{session_id}/messages",
    response_model=list[ChatMessageResponse],
)
def list_messages(
    session_id: UUID,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> list[ChatMessageResponse]:
    session = _get_owned_session(db, session_id, current_user)
    messages = db.scalars(
        select(ChatMessage)
        .where(ChatMessage.session_id == session.id)
        .order_by(ChatMessage.created_at.asc(), ChatMessage.id.asc())
    ).all()

    return [
        ChatMessageResponse.model_validate(message) for message in messages
    ]


@router.delete("/sessions/{session_id}", status_code=204)
def delete_session(
    session_id: UUID,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> None:
    session = _get_owned_session(db, session_id, current_user)
    db.delete(session)
    db.commit()