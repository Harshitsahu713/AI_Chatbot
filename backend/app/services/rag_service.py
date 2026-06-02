import logging
import os
import uuid
from typing import List, Optional, Tuple
from pathlib import Path

from langchain_community.document_loaders import PyMuPDFLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.embeddings import SentenceTransformerEmbeddings

from app.db.chromadb_client import get_pdf_collection
from app.core.config import settings

logger = logging.getLogger(__name__)

# using a lightweight local model, no API key needed
EMBEDDING_MODEL = "all-MiniLM-L6-v2"


def get_embedder():
    return SentenceTransformerEmbeddings(model_name=EMBEDDING_MODEL)


async def process_pdf(file_path: str, filename: str) -> Tuple[int, str]:
    collection = get_pdf_collection()
    if collection is None:
        raise RuntimeError("ChromaDB not initialized")

    try:
        logger.info(f"loading pdf: {filename}")
        loader = PyMuPDFLoader(file_path)
        documents = loader.load()

        if not documents:
            raise ValueError("pdf appears to be empty or unreadable")

        # split into chunks with some overlap so context doesn't break at boundaries
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=50,
            length_function=len,
        )
        chunks = splitter.split_documents(documents)
        logger.info(f"split into {len(chunks)} chunks")

        embedder = get_embedder()
        doc_id = str(uuid.uuid4())

        texts = [chunk.page_content for chunk in chunks]
        embeddings = embedder.embed_documents(texts)

        ids = [f"{doc_id}_chunk_{i}" for i in range(len(chunks))]
        metadatas = [
            {
                "filename": filename,
                "doc_id": doc_id,
                "page": chunk.metadata.get("page", 0),
                "chunk_index": i
            }
            for i, chunk in enumerate(chunks)
        ]

        collection.add(
            ids=ids,
            embeddings=embeddings,
            documents=texts,
            metadatas=metadatas
        )

        logger.info(f"stored {len(chunks)} chunks in chromadb for '{filename}'")
        return len(chunks), doc_id

    except Exception as e:
        logger.error(f"pdf processing failed: {e}")
        raise


async def retrieve_relevant_chunks(
    query: str,
    top_k: int = 3,
    doc_id: Optional[str] = None
) -> Tuple[List[str], List[str]]:
    collection = get_pdf_collection()
    if collection is None:
        return [], []

    try:
        embedder = get_embedder()
        query_embedding = embedder.embed_query(query)

        where_filter = {"doc_id": doc_id} if doc_id else None

        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=min(top_k, collection.count()),
            where=where_filter,
            include=["documents", "metadatas", "distances"]
        )

        if not results or not results["documents"]:
            return [], []

        chunks = results["documents"][0]
        sources = list(set(
            meta.get("filename", "Unknown")
            for meta in results["metadatas"][0]
        ))

        return chunks, sources

    except Exception as e:
        logger.error(f"chromadb retrieval failed: {e}")
        return [], []
