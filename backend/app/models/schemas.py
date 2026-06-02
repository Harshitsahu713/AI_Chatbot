"""
Pydantic Models (Schemas)
=========================
These define the shape of data coming IN and going OUT of our API.
Pydantic automatically validates and serializes/deserializes data.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ─── Chat Schemas ───────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    """A single message in a conversation."""
    role: str = Field(..., description="Either 'user' or 'assistant'")
    content: str = Field(..., description="The message text")
    timestamp: Optional[datetime] = Field(default_factory=datetime.utcnow)


class ChatRequest(BaseModel):
    """Request body for the /chat endpoint."""
    session_id: str = Field(..., description="Unique identifier for this conversation")
    message: str = Field(..., description="The user's message")
    language: Optional[str] = Field(default="en", description="Language code (e.g. 'en', 'es', 'fr')")
    use_pdf_context: Optional[bool] = Field(default=False, description="Whether to search PDFs for context")

    class Config:
        json_schema_extra = {
            "example": {
                "session_id": "user_123_session_1",
                "message": "What is the capital of France?",
                "language": "en",
                "use_pdf_context": False
            }
        }


class ChatResponse(BaseModel):
    """Response from the /chat endpoint."""
    session_id: str
    response: str
    sources: Optional[List[str]] = []   # PDF sources used (if RAG was applied)
    tokens_used: Optional[int] = None


# ─── Memory Schemas ─────────────────────────────────────────────────────────────

class ConversationHistory(BaseModel):
    """Full conversation history for a session."""
    session_id: str
    messages: List[ChatMessage]
    created_at: datetime
    updated_at: datetime


class MemoryRequest(BaseModel):
    """Request to fetch memory for a session."""
    session_id: str
    limit: Optional[int] = Field(default=10, description="Max messages to retrieve")


# ─── PDF Schemas ────────────────────────────────────────────────────────────────

class PDFUploadResponse(BaseModel):
    """Response after a PDF is uploaded and processed."""
    filename: str
    chunks_created: int
    message: str
    doc_id: str


class PDFQueryRequest(BaseModel):
    """Request to query the PDF knowledge base."""
    session_id: str
    question: str
    top_k: Optional[int] = Field(default=3, description="Number of relevant chunks to retrieve")


# ─── Voice Schemas ──────────────────────────────────────────────────────────────

class VoiceResponse(BaseModel):
    """Response after processing a voice message."""
    transcribed_text: str
    ai_response: str
    audio_base64: Optional[str] = None   # Base64-encoded audio of the response


# ─── Health Schema ──────────────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    """Health check response."""
    status: str
    mongodb: str
    chromadb: str
    ollama: str
    version: str
