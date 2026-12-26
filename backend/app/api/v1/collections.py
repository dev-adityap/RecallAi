import logging
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser
from app.core.database import get_db
from app.models.collection import Collection
from app.models.document import Document
from app.models.user import User
from app.schemas.collection import CollectionCreate, CollectionResponse

router = APIRouter(tags=["collections"])
logger = logging.getLogger(__name__)


def _get_owned_collection(
    db: Session,
    collection_id: UUID,
    current_user: User,
) -> Collection:
    collection = db.scalar(
        select(Collection).where(
            Collection.id == collection_id,
            Collection.user_id == current_user.id,
        )
    )
    if collection is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Collection not found",
        )
    return collection


def _to_response(
    collection: Collection,
    document_count: int,
) -> CollectionResponse:
    return CollectionResponse(
        id=collection.id,
        name=collection.name,
        description=collection.description,
        created_at=collection.created_at,
        document_count=document_count,
    )


@router.get("", response_model=list[CollectionResponse])
def list_collections(
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> list[CollectionResponse]:
    collections = db.scalars(
        select(Collection)
        .where(Collection.user_id == current_user.id)
        .order_by(Collection.created_at.desc())
    ).all()

    responses: list[CollectionResponse] = []
    for collection in collections:
        document_count = (
            db.scalar(
                select(func.count())
                .select_from(Document)
                .where(
                    Document.collection_id == collection.id,
                    Document.user_id == current_user.id,
                )
            )
            or 0
        )
        responses.append(_to_response(collection, document_count))

    return responses


@router.post("", response_model=CollectionResponse, status_code=201)
def create_collection(
    payload: CollectionCreate,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> CollectionResponse:
    collection = Collection(
        user_id=current_user.id,
        name=payload.name,
        description=payload.description,
    )
    db.add(collection)
    db.commit()
    db.refresh(collection)

    return _to_response(collection, 0)


@router.delete("/{collection_id}", status_code=204)
def delete_collection(
    collection_id: UUID,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> None:
    collection = _get_owned_collection(db, collection_id, current_user)
    db.delete(collection)
    db.commit()