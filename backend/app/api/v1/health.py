from fastapi import APIRouter

from app.core.config import settings
from app.core.database import check_db_connection

router = APIRouter(tags=["health"])


@router.get("/health")
def health() -> dict[str, object]:
    database_connected, database_error = check_db_connection()

    return {
        "status": "ok" if database_connected else "degraded",
        "app_name": settings.app_name,
        "environment": settings.environment,
        "database": {
            "status": "connected" if database_connected else "disconnected",
            "error": database_error,
        },
    }