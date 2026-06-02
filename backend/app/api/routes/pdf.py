import logging
import os
import shutil
from pathlib import Path
from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import JSONResponse

from app.models.schemas import PDFUploadResponse
from app.services.rag_service import process_pdf, retrieve_relevant_chunks
from app.core.config import settings

logger = logging.getLogger(__name__)
router = APIRouter()

UPLOAD_DIR = Path(settings.UPLOAD_DIR)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@router.post("/pdf/upload", response_model=PDFUploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    file_path = UPLOAD_DIR / file.filename
    try:
        with open(file_path, "wb") as f:
            total_size = 0
            max_size = settings.MAX_FILE_SIZE_MB * 1024 * 1024
            while chunk := await file.read(1024 * 1024):
                total_size += len(chunk)
                if total_size > max_size:
                    f.close()
                    os.remove(file_path)
                    raise HTTPException(
                        status_code=413,
                        detail=f"File exceeds max size of {settings.MAX_FILE_SIZE_MB}MB"
                    )
                f.write(chunk)

        logger.info(f"saved pdf: {file_path} ({total_size / 1024:.1f} KB)")

        num_chunks, doc_id = await process_pdf(str(file_path), file.filename)

        return PDFUploadResponse(
            filename=file.filename,
            chunks_created=num_chunks,
            doc_id=doc_id,
            message=f"PDF processed! Created {num_chunks} searchable chunks."
        )

    except HTTPException:
        raise
    except Exception as e:
        if file_path.exists():
            os.remove(file_path)
        logger.error(f"pdf upload failed: {e}")
        raise HTTPException(status_code=500, detail=f"PDF processing failed: {str(e)}")


@router.post("/pdf/query")
async def query_pdf(session_id: str, question: str, top_k: int = 3):
    if not question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    chunks, sources = await retrieve_relevant_chunks(question, top_k=top_k)

    if not chunks:
        return {
            "question": question,
            "answer": "No relevant information found in uploaded documents.",
            "sources": [],
            "chunks": []
        }

    return {
        "question": question,
        "chunks": chunks,
        "sources": sources,
        "count": len(chunks)
    }


@router.get("/pdf/list")
async def list_pdfs():
    try:
        files = [
            {
                "filename": f.name,
                "size_kb": round(f.stat().st_size / 1024, 2),
            }
            for f in UPLOAD_DIR.iterdir()
            if f.suffix.lower() == ".pdf"
        ]
        return {"files": files, "total": len(files)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
