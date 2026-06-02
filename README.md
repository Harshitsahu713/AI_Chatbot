# AI Chatbot

A full-stack AI chatbot I built using Ollama (llama3), LangChain, MongoDB, and ChromaDB. Supports PDF chat (RAG), voice input/output, and persistent conversation memory.

---

## Project Structure

```
AI_Chatbot/
├── backend/                   # FastAPI Python backend
│   ├── app/
│   │   ├── api/routes/        # API route handlers
│   │   │   ├── chat.py
│   │   │   ├── memory.py
│   │   │   ├── pdf.py
│   │   │   ├── voice.py
│   │   │   └── health.py
│   │   ├── core/
│   │   │   └── config.py      # env-based settings
│   │   ├── db/
│   │   │   ├── mongodb.py
│   │   │   └── chromadb_client.py
│   │   ├── models/
│   │   │   └── schemas.py
│   │   └── services/
│   │       ├── chat_service.py
│   │       ├── memory_service.py
│   │       ├── rag_service.py
│   │       └── voice_service.py
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── docker-compose.yml
└── README.md
```

---

## Requirements

- Python 3.11+
- Node.js 18+
- MongoDB (local or Atlas)
- Ollama — https://ollama.com

---

## Setup

### 1. Install Ollama and pull the model

```bash
# download from https://ollama.com/download
ollama serve
ollama pull llama3
```

### 2. Backend

```bash
cd AI_Chatbot/backend

# create and activate venv
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

pip install -r requirements.txt

# copy env file and fill in your values
copy .env.example .env

# start the server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend runs at: http://localhost:8000  
API docs at: http://localhost:8000/docs

### 3. Frontend

```bash
cd AI_Chatbot/frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

---

## MongoDB

**Atlas (recommended):** Create a free cluster at https://cloud.mongodb.com, get the connection string and set it in `.env`:

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/
```

**Local:** The default `.env` already points to `mongodb://localhost:27017`.

---

## Features

- **Chat** — context-aware responses with conversation history
- **PDF Chat (RAG)** — upload a PDF, ask questions about it
- **Voice** — speak your message, get an audio response back
- **Multi-language** — responds in the user's language
- **Memory** — all conversations stored in MongoDB, browsable from sidebar

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/chat` | Send a message |
| GET | `/api/v1/memory/{session_id}` | Get chat history |
| GET | `/api/v1/memory/sessions` | List all sessions |
| DELETE | `/api/v1/memory/{session_id}` | Delete a session |
| POST | `/api/v1/pdf/upload` | Upload PDF |
| POST | `/api/v1/pdf/query` | Query PDF |
| POST | `/api/v1/voice/chat` | Voice chat |
| POST | `/api/v1/voice/transcribe` | Audio to text |
| GET | `/api/v1/health` | Health check |

---

## Environment Variables

Copy `.env.example` to `.env` and update the values:

```env
MONGO_URI=mongodb://localhost:27017
MONGO_DB_NAME=ai_chatbot
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3
WHISPER_MODEL=base
CHROMA_PERSIST_DIR=./chroma_db
UPLOAD_DIR=./uploads
```

---

## Tech Stack

| Part | Tech |
|------|------|
| LLM | Ollama (llama3) |
| AI Framework | LangChain |
| Backend | FastAPI + Python |
| Frontend | React + Vite + Tailwind |
| Database | MongoDB (Motor) |
| Vector Store | ChromaDB |
| Embeddings | sentence-transformers |
| PDF Parsing | PyMuPDF |
| Speech-to-Text | faster-whisper |
| Text-to-Speech | gTTS |

---

## Docker

```bash
cd AI_Chatbot
docker-compose up --build
```

---

## License

MIT
