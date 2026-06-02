import logging
from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import JSONResponse

from app.models.schemas import VoiceResponse
from app.services.voice_service import transcribe_audio, text_to_speech
from app.services.chat_service import process_chat

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/voice/transcribe")
async def transcribe(
    file: UploadFile = File(...),
    language: str = "en"
):
    audio_bytes = await file.read()

    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Empty audio file")

    transcribed_text = await transcribe_audio(audio_bytes, language=language)

    return {
        "transcribed_text": transcribed_text,
        "language": language
    }


@router.post("/voice/speak")
async def speak(text: str, language: str = "en"):
    if not text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    audio_base64 = await text_to_speech(text, language=language)

    if not audio_base64:
        raise HTTPException(
            status_code=500,
            detail="TTS failed. Check internet connection (gTTS requires it)."
        )

    return {
        "audio_base64": audio_base64,
        "format": "mp3",
        "language": language
    }


@router.post("/voice/chat", response_model=VoiceResponse)
async def voice_chat(
    file: UploadFile = File(...),
    session_id: str = "default",
    language: str = "en"
):
    # step 1: audio -> text
    audio_bytes = await file.read()
    transcribed_text = await transcribe_audio(audio_bytes, language=language)

    if not transcribed_text or "error" in transcribed_text.lower():
        raise HTTPException(status_code=422, detail=f"Transcription failed: {transcribed_text}")

    # step 2: text -> AI response
    ai_response, _ = await process_chat(
        session_id=session_id,
        user_message=transcribed_text,
        language=language
    )

    # step 3: AI response -> audio
    audio_base64 = await text_to_speech(ai_response, language=language)

    return VoiceResponse(
        transcribed_text=transcribed_text,
        ai_response=ai_response,
        audio_base64=audio_base64
    )
