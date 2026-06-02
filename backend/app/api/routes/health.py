import logging
import httpx
from fastapi import APIRouter
from app.models.schemas import HealthResponse
from app.db.mongodb import get_database
from app.db.chromadb_client import get_chroma_client
from app.core.config import settings

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health_check():
    # check mongodb
    mongo_status = "disconnected"
    try:
        db = get_database()
        if db is not None:
            await db.command("ping")
            mongo_status = "connected"
    except Exception:
        mongo_status = "error"

    # check chromadb
    chroma_status = "disconnected"
    try:
        client = get_chroma_client()
        if client is not None:
            client.heartbeat()
            chroma_status = "connected"
    except Exception:
        chroma_status = "error"

    # check ollama
    ollama_status = "disconnected"
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(f"{settings.OLLAMA_BASE_URL}/api/tags")
            if resp.status_code == 200:
                models = resp.json().get("models", [])
                model_names = [m.get("name", "") for m in models]
                if any(settings.OLLAMA_MODEL in name for name in model_names):
                    ollama_status = f"connected ({settings.OLLAMA_MODEL} available)"
                else:
                    ollama_status = f"connected (run: ollama pull {settings.OLLAMA_MODEL})"
    except Exception:
        ollama_status = "offline (run: ollama serve)"

    overall = "healthy" if all(
        s.startswith("connected") for s in [mongo_status, chroma_status]
    ) else "degraded"

    return HealthResponse(
        status=overall,
        mongodb=mongo_status,
        chromadb=chroma_status,
        ollama=ollama_status,
        version="1.0.0"
    )
