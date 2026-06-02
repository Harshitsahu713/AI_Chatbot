import logging
import io
import base64
import tempfile
import os
from typing import Optional

# pyrefly: ignore [missing-import]
from gtts import gTTS
from app.core.config import settings

logger = logging.getLogger(__name__)


async def transcribe_audio(audio_bytes: bytes, language: str = "en") -> str:
    try:
        # pyrefly: ignore [missing-import]
        from faster_whisper import WhisperModel

        # whisper needs a file path, so save bytes to temp file
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            tmp.write(audio_bytes)
            tmp_path = tmp.name

        try:
            logger.info(f"loading whisper model: {settings.WHISPER_MODEL}")
            model = WhisperModel(
                settings.WHISPER_MODEL,
                device="cpu",
                compute_type="int8"
            )

            segments, info = model.transcribe(
                tmp_path,
                language=language if language != "en" else None,
                beam_size=5
            )
            text = " ".join(seg.text for seg in segments).strip()
            logger.info(f"transcribed: '{text}'")
            return text

        finally:
            os.unlink(tmp_path)

    except ImportError:
        logger.error("faster-whisper not installed")
        return "Voice transcription unavailable. Please install faster-whisper."
    except Exception as e:
        logger.error(f"transcription failed: {e}")
        return f"Transcription error: {str(e)}"


async def text_to_speech(text: str, language: str = "en") -> Optional[str]:
    try:
        tts = gTTS(text=text, lang=language, slow=False)

        # write to in-memory buffer instead of disk
        audio_buffer = io.BytesIO()
        tts.write_to_fp(audio_buffer)
        audio_buffer.seek(0)

        # encode as base64 so it can go in the json response
        audio_base64 = base64.b64encode(audio_buffer.read()).decode("utf-8")
        return audio_base64

    except Exception as e:
        logger.error(f"tts failed: {e}")
        return None
