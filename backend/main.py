import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.api.routes import chat, memory, pdf, voice, health
from app.core.config import settings
from app.db.mongodb import connect_to_mongo, close_mongo_connection
from app.db.chromadb_client import init_chromadb

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("starting up...")
    await connect_to_mongo()
    init_chromadb()
    yield
    logger.info("shutting down...")
    await close_mongo_connection()


app = FastAPI(
    title="AI Chatbot API",
    description="Local AI Chatbot with RAG, Voice, and Memory",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# allow all origins for now (can restrict later in prod)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api/v1", tags=["Health"])
app.include_router(chat.router,   prefix="/api/v1", tags=["Chat"])
app.include_router(memory.router, prefix="/api/v1", tags=["Memory"])
app.include_router(pdf.router,    prefix="/api/v1", tags=["PDF"])
app.include_router(voice.router,  prefix="/api/v1", tags=["Voice"])


@app.get("/")
async def root():
    return {
        "message": "AI Chatbot backend is running",
        "docs": "/docs",
        "version": "1.0.0"
    }
