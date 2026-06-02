/**
 * ChatInput Component
 * ===================
 * The message input bar at the bottom of the chat.
 * Features:
 * - Auto-expanding textarea
 * - Submit on Enter (Shift+Enter for newline)
 * - PDF upload button
 * - Voice recording button
 * - Character-aware send button
 */

import { useState, useRef, useCallback } from 'react';
import { Send, FileUp } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import VoiceRecorder from './VoiceRecorder';

export default function ChatInput({ onOpenPDF }) {
  const { sendMessage, isLoading } = useChat();
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  /** Auto-resize the textarea as the user types */
  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';  // Max 160px
  }, []);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isLoading) return;
    sendMessage(text);
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [input, isLoading, sendMessage]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();  // Don't add newline
      handleSend();
    }
  };

  const canSend = input.trim().length > 0 && !isLoading;

  return (
    <div className="p-4 border-t border-white/10">
      <div className="glass-card flex items-end gap-2 p-2">
        {/* PDF Upload Button */}
        <button
          id="pdf-upload-btn"
          onClick={onOpenPDF}
          title="Upload PDF document"
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
            bg-white/5 border border-white/10 text-slate-400
            hover:text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/30
            transition-all duration-200"
        >
          <FileUp size={17} />
        </button>

        {/* Voice Recorder */}
        <VoiceRecorder />

        {/* Text Input */}
        <textarea
          ref={textareaRef}
          id="chat-input"
          value={input}
          onChange={(e) => { setInput(e.target.value); adjustHeight(); }}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything... (Enter to send, Shift+Enter for new line)"
          disabled={isLoading}
          rows={1}
          className="flex-1 bg-transparent text-white placeholder-slate-500 text-sm
            resize-none outline-none py-2 px-1
            min-h-[40px] max-h-40 leading-relaxed
            disabled:opacity-50"
        />

        {/* Send Button */}
        <button
          id="send-btn"
          onClick={handleSend}
          disabled={!canSend}
          title="Send message (Enter)"
          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200
            ${canSend
              ? 'bg-gradient-to-br from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 active:scale-95'
              : 'bg-white/5 text-slate-600 cursor-not-allowed'
            }`}
        >
          <Send size={16} />
        </button>
      </div>

      {/* Helper text */}
      <p className="text-xs text-slate-600 text-center mt-2">
        AI can make mistakes. Verify important information.
      </p>
    </div>
  );
}
