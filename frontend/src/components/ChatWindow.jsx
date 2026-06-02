/**
 * ChatWindow Component
 * ====================
 * The main chat area. Shows:
 * - Welcome screen when no messages
 * - List of chat messages
 * - Typing indicator when waiting for AI
 * - Auto-scrolls to latest message
 */

import { Bot, Sparkles, FileText, Mic, Globe } from 'lucide-react';
import ChatMessage from './ChatMessage';
import TypingIndicator from './TypingIndicator';
import { useChat } from '../context/ChatContext';

const EXAMPLE_PROMPTS = [
  "Explain quantum computing in simple terms",
  "Write a Python function to sort a list",
  "What are the best practices for REST APIs?",
  "Summarize the uploaded PDF document",
];

export default function ChatWindow() {
  const { messages, isLoading, messagesEndRef, sendMessage } = useChat();

  const isEmpty = messages.length === 0;

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4">
      {isEmpty ? (
        /* ── Welcome Screen ─────────────────────────────────────────────── */
        <div className="h-full flex flex-col items-center justify-center text-center py-8 animate-fade-in">
          {/* Logo */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 via-blue-600 to-violet-700 flex items-center justify-center mb-5 shadow-2xl shadow-blue-500/30">
            <Bot size={32} className="text-white" />
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">How can I help you?</h2>
          <p className="text-slate-400 text-sm max-w-sm mb-8">
            Powered by <span className="text-blue-400 font-semibold">llama3</span> via Ollama.
            Ask anything, upload PDFs, or use your voice.
          </p>

          {/* Feature Pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-8 max-w-sm">
            {[
              { icon: Sparkles,  label: 'Smart AI Chat' },
              { icon: FileText,  label: 'PDF Chat (RAG)' },
              { icon: Mic,       label: 'Voice Input'    },
              { icon: Globe,     label: 'Multi-language' },
            ].map(({ icon: Icon, label }) => (
              <span key={label} className="flex items-center gap-1.5 text-xs text-slate-400 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
                <Icon size={11} className="text-blue-400" />
                {label}
              </span>
            ))}
          </div>

          {/* Example Prompts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
            {EXAMPLE_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => sendMessage(prompt)}
                className="text-left text-xs text-slate-300 glass-card px-3 py-2.5 hover:border-blue-500/30 hover:text-white transition-all duration-200 hover:bg-blue-500/5"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* ── Messages ────────────────────────────────────────────────────── */
        <div className="max-w-3xl mx-auto">
          {messages.map(msg => (
            <ChatMessage key={msg.id} message={msg} />
          ))}

          {/* Show typing indicator while waiting for response */}
          {isLoading && <TypingIndicator />}

          {/* Invisible anchor for auto-scroll */}
          <div ref={messagesEndRef} />
        </div>
      )}
    </div>
  );
}
