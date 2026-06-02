# ─────────────────────────────────────────────────────────────────
# Dockerfile — Backend
# Multi-stage build for a lean production image
# ─────────────────────────────────────────────────────────────────

FROM python:3.11-slim AS base

# Set working directory inside the container
WORKDIR /app

# Install system dependencies for Whisper (ffmpeg) and PyMuPDF
RUN apt-get update && apt-get install -y \
    ffmpeg \
    libsm6 \
    libxext6 \
    && rm -rf /var/lib/apt/lists/*

# Copy and install Python dependencies first (for Docker cache efficiency)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the backend code
COPY . .

# Create directories that the app needs
RUN mkdir -p uploads chroma_db

# Expose the port FastAPI runs on
EXPOSE 8000

# Start the FastAPI server
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
