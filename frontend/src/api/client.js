/**
 * Centralized axios instance for all API calls.
 */

import axios from 'axios';

// Create a reusable axios instance with defaults
const api = axios.create({
  baseURL: `http://${window.location.hostname}:8000/api/v1`,
  timeout: 300000,   // 5 minutes — PDF extraction + embedding can be slow for large files
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor - Log outgoing requests
api.interceptors.request.use(
  (config) => {
    console.log(`➡️ API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.detail || error.message || 'Unknown error';
    console.error(`❌ API Error: ${message}`);
    return Promise.reject(new Error(message));
  }
);


// Chat API

/**
 * Send a chat message and get an AI response.
 * @param {string} sessionId - Unique conversation ID
 * @param {string} message   - User's message
 * @param {string} language  - Language code (e.g. 'en', 'es')
 * @param {boolean} usePdfContext - Whether to use RAG
 */
export const sendChatMessage = async (sessionId, message, language = 'en', usePdfContext = false) => {
  const response = await api.post('/chat', {
    session_id: sessionId,
    message,
    language,
    use_pdf_context: usePdfContext,
  });
  return response.data;
};


// Memory API

/**
 * Get conversation history for a session.
 */
export const getSessionHistory = async (sessionId, limit = 50) => {
  const response = await api.get(`/memory/${sessionId}?limit=${limit}`);
  return response.data;
};

/**
 * Get all conversation sessions.
 */
export const getAllSessions = async () => {
  const response = await api.get('/memory/sessions');
  return response.data;
};

/**
 * Delete a conversation session.
 */
export const deleteSession = async (sessionId) => {
  const response = await api.delete(`/memory/${sessionId}`);
  return response.data;
};


// PDF API

/**
 * Upload a PDF file for processing.
 * @param {File} file - The PDF file object from an input element
 */
export const uploadPDF = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/pdf/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    },
  });
  return response.data;
};

/**
 * List all uploaded PDFs.
 */
export const listPDFs = async () => {
  const response = await api.get('/pdf/list');
  return response.data;
};


// Voice API

/**
 * Transcribe an audio blob to text using Whisper.
 * @param {Blob} audioBlob - Recorded audio from the browser
 */
export const transcribeAudio = async (audioBlob, language = 'en') => {
  const formData = new FormData();
  formData.append('file', audioBlob, 'recording.webm');

  const response = await api.post(`/voice/transcribe?language=${language}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

/**
 * Full voice chat: audio in → AI response + audio out.
 */
export const voiceChat = async (audioBlob, sessionId, language = 'en') => {
  const formData = new FormData();
  formData.append('file', audioBlob, 'recording.webm');

  const response = await api.post(
    `/voice/chat?session_id=${sessionId}&language=${language}`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return response.data;
};


// Health API

/**
 * Check backend service health.
 */
export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export default api;
