import logging
from datetime import datetime
from typing import List, Dict, Optional
from app.db.mongodb import get_conversations_collection

logger = logging.getLogger(__name__)

# fallback in case mongodb is not connected
IN_MEMORY_SESSIONS = {}


async def save_message(session_id: str, role: str, content: str) -> bool:
    collection = get_conversations_collection()
    message = {
        "role": role,
        "content": content,
        "timestamp": datetime.utcnow()
    }

    if collection is None:
        # no mongodb, store in memory
        now = datetime.utcnow()
        if session_id not in IN_MEMORY_SESSIONS:
            IN_MEMORY_SESSIONS[session_id] = {
                "session_id": session_id,
                "created_at": now,
                "updated_at": now,
                "messages": []
            }
        IN_MEMORY_SESSIONS[session_id]["messages"].append(message)
        IN_MEMORY_SESSIONS[session_id]["updated_at"] = now
        return True

    try:
        await collection.update_one(
            {"session_id": session_id},
            {
                "$push": {"messages": message},
                "$set": {"updated_at": datetime.utcnow()},
                "$setOnInsert": {"created_at": datetime.utcnow()}
            },
            upsert=True
        )
        return True
    except Exception as e:
        logger.error(f"failed to save message: {e}")
        return False


async def get_session_history(session_id: str, limit: int = 10) -> List[Dict]:
    collection = get_conversations_collection()

    if collection is None:
        session = IN_MEMORY_SESSIONS.get(session_id)
        if not session:
            return []
        return session.get("messages", [])[-limit:]

    try:
        doc = await collection.find_one({"session_id": session_id})
        if not doc:
            return []
        messages = doc.get("messages", [])
        return messages[-limit:]
    except Exception as e:
        logger.error(f"failed to get session history: {e}")
        return []


async def get_all_sessions() -> List[Dict]:
    collection = get_conversations_collection()

    if collection is None:
        sorted_sessions = sorted(
            IN_MEMORY_SESSIONS.values(),
            key=lambda x: x["updated_at"],
            reverse=True
        )
        sessions = []
        for doc in sorted_sessions:
            messages = doc.get("messages", [])
            last_msg = messages[-1]["content"][:100] if messages else ""
            sessions.append({
                "session_id": doc["session_id"],
                "created_at": doc.get("created_at"),
                "updated_at": doc.get("updated_at"),
                "message_count": len(messages),
                "last_message": last_msg
            })
        return sessions

    try:
        cursor = collection.find(
            {},
            {"session_id": 1, "created_at": 1, "updated_at": 1, "messages": 1}
        ).sort("updated_at", -1)

        sessions = []
        async for doc in cursor:
            sessions.append({
                "session_id": doc["session_id"],
                "created_at": doc.get("created_at"),
                "updated_at": doc.get("updated_at"),
                "message_count": len(doc.get("messages", [])),
                "last_message": doc.get("messages", [{}])[-1].get("content", "")[:100]
            })
        return sessions
    except Exception as e:
        logger.error(f"failed to get sessions: {e}")
        return []


async def delete_session(session_id: str) -> bool:
    collection = get_conversations_collection()

    if collection is None:
        if session_id in IN_MEMORY_SESSIONS:
            del IN_MEMORY_SESSIONS[session_id]
            return True
        return False

    try:
        result = await collection.delete_one({"session_id": session_id})
        return result.deleted_count > 0
    except Exception as e:
        logger.error(f"failed to delete session: {e}")
        return False
