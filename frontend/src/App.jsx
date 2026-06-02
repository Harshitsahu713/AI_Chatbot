/**
 * App.jsx — Root Component
 * ========================
 * Assembles the full chatbot UI from components:
 * - Sidebar (left: history, settings)
 * - Main area (top: status bar, center: chat, bottom: input)
 */

import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { ChatProvider } from './context/ChatContext';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import StatusBar from './components/StatusBar';
import PDFUpload from './components/PDFUpload';

export default function App() {
  const [showPDFModal, setShowPDFModal] = useState(false);

  return (
    <ChatProvider>
      {/* Full-screen gradient background */}
      <div className="gradient-bg h-screen flex overflow-hidden">
        
        {/* ── Sidebar ────────────────────────────────────────────────── */}
        <Sidebar />

        {/* ── Main Chat Area ─────────────────────────────────────────── */}
        <main className="flex-1 flex flex-col m-3 glass-card overflow-hidden">
          {/* Status bar — shows MongoDB/ChromaDB/Ollama status */}
          <StatusBar />

          {/* Chat messages area — scrollable */}
          <ChatWindow />

          {/* Message input bar */}
          <ChatInput onOpenPDF={() => setShowPDFModal(true)} />
        </main>
      </div>

      {/* ── PDF Upload Modal ───────────────────────────────────────────── */}
      {showPDFModal && (
        <PDFUpload onClose={() => setShowPDFModal(false)} />
      )}

      {/* ── Toast Notifications ────────────────────────────────────────── */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#e2e8f0',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#34d399', secondary: '#1e293b' } },
          error:   { iconTheme: { primary: '#f87171', secondary: '#1e293b' } },
        }}
      />
    </ChatProvider>
  );
}
