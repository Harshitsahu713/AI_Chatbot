import logging
from fastapi import APIRouter, HTTPException
from app.models.schemas import ChatRequest, ChatResponse
from app.services.chat_service import process_chat

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    logger.info(f"chat request: session={request.session_id}, lang={request.language}")

    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    response_text, sources = await process_chat(
        session_id=request.session_id,
        user_message=request.message,
        language=request.language,
        use_pdf_context=request.use_pdf_context
    )

    return ChatResponse(
        session_id=request.session_id,
        response=response_text,
        sources=sources
    )
