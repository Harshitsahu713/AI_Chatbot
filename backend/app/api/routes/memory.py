import logging
from fastapi import APIRouter, HTTPException
from app.services.memory_service import (
    get_session_history,
    get_all_sessions,
    delete_session
)

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/memory/sessions")
async def list_sessions():
    sessions = await get_all_sessions()
    return {"sessions": sessions, "total": len(sessions)}


@router.get("/memory/{session_id}")
async def get_history(session_id: str, limit: int = 20):
    messages = await get_session_history(session_id, limit=limit)
    return {
        "session_id": session_id,
        "messages": messages,
        "count": len(messages)
    }


@router.delete("/memory/{session_id}")
async def clear_session(session_id: str):
    success = await delete_session(session_id)
    if success:
        return {"message": f"session '{session_id}' cleared"}
    else:
        raise HTTPException(
            status_code=404,
            detail=f"session '{session_id}' not found"
        )
