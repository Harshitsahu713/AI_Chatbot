"""
ChromaDB Client
===============
Manages the ChromaDB vector database for storing PDF embeddings.
ChromaDB lets us do semantic search (find similar text chunks).
"""

import logging
# pyrefly: ignore [missing-import]
import chromadb
from app.core.config import settings

logger = logging.getLogger(__name__)

# Global ChromaDB client and collection
chroma_client = None
pdf_collection = None


def init_chromadb():
    """
    Initialize ChromaDB with persistence.
    Data is saved to disk so embeddings survive server restarts.
    """
    global chroma_client, pdf_collection
    try:
        # PersistentClient saves data to the chroma_persist_dir folder
        chroma_client = chromadb.PersistentClient(
            path=settings.CHROMA_PERSIST_DIR
        )
        # Get or create a collection for storing PDF document chunks
        pdf_collection = chroma_client.get_or_create_collection(
            name=settings.CHROMA_COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"}  # Use cosine similarity
        )
        logger.info(f"✅ ChromaDB initialized. Collection: {settings.CHROMA_COLLECTION_NAME}")
    except Exception as e:
        logger.error(f"❌ ChromaDB initialization failed: {e}")


def get_pdf_collection():
    """Return the ChromaDB collection for PDF documents."""
    return pdf_collection


def get_chroma_client():
    """Return the ChromaDB client."""
    return chroma_client
