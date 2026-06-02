/**
 * Sidebar Component
 * =================
 * Left panel showing:
 * - New Chat button
 * - Language selector
 * - Chat history from MongoDB
 * - PDF context toggle
 */

import { useEffect, useState } from 'react';
import { MessageSquare, Plus, Trash2, Clock, FileText, Globe, Bot, ChevronRight } from 'lucide-react';
import { useChat } from '../context/ChatContext';

// Supported languages
const LANGUAGES = [
  { code: 'en', name: 'English',    flag: '🇺🇸' },
  { code: 'es', name: 'Spanish',    flag: '🇪🇸' },
  { code: 'fr', name: 'French',     flag: '🇫🇷' },
  { code: 'de', name: 'German',     flag: '🇩🇪' },
  { code: 'hi', name: 'Hindi',      flag: '🇮🇳' },
  { code: 'zh', name: 'Chinese',    flag: '🇨🇳' },
  { code: 'ar', name: 'Arabic',     flag: '🇸🇦' },
  { code: 'pt', name: 'Portuguese', flag: '🇧🇷' },
  { code: 'ja', name: 'Japanese',   flag: '🇯🇵' },
  { code: 'ru', name: 'Russian',    flag: '🇷🇺' },
];

export default function Sidebar() {
  const {
    sessionId,
    sessions,
    language,
    usePdfContext,
    setLanguage,
    setUsePdfContext,
    newConversation,
    loadSessions,
    switchSession,
    clearSession,
  } = useChat();

  const [showLangPicker, setShowLangPicker] = useState(false);

  // Load sessions when sidebar mounts
  useEffect(() => {
    loadSessions();
  }, []);

  const selectedLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  const formatTime = (ts) => {
    if (!ts) return '';
    try {
      const d = new Date(ts);
      const now = new Date();
      const diffHours = (now - d) / 3600000;
      if (diffHours < 1) return 'Just now';
      if (diffHours < 24) return `${Math.floor(diffHours)}h ago`;
      return d.toLocaleDateString();
    } catch { return ''; }
  };

  return (
    <aside className="w-72 flex-shrink-0 glass-card m-3 mr-0 flex flex-col overflow-hidden">
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Bot size={18} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-sm">AI Chatbot</h1>
            <p className="text-xs text-slate-400">Powered by llama3</p>
          </div>
        </div>

        {/* New Chat Button */}
        <button
          onClick={newConversation}
          className="btn-primary w-full flex items-center justify-center gap-2 py-2.5"
        >
          <Plus size={16} />
          New Chat
        </button>
      </div>

      {/* ── Settings ─────────────────────────────────────────── */}
      <div className="p-4 border-b border-white/10 space-y-3">
        {/* Language Selector */}
        <div className="relative">
          <button
            onClick={() => setShowLangPicker(!showLangPicker)}
            className="btn-ghost w-full flex items-center gap-2 text-sm"
          >
            <Globe size={15} className="text-blue-400" />
            <span>{selectedLang.flag} {selectedLang.name}</span>
            <ChevronRight size={14} className={`ml-auto transition-transform ${showLangPicker ? 'rotate-90' : ''}`} />
          </button>

          {showLangPicker && (
            <div className="absolute top-full left-0 right-0 mt-1 glass-card py-1 z-50 max-h-48 overflow-y-auto shadow-2xl">
              {LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => { setLanguage(lang.code); setShowLangPicker(false); }}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-white/10 flex items-center gap-2 transition-colors
                    ${language === lang.code ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300'}`}
                >
                  {lang.flag} {lang.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* PDF Context Toggle */}
        <label className="flex items-center gap-2 cursor-pointer group">
          <div className="relative">
            <input
              type="checkbox"
              checked={usePdfContext}
              onChange={e => setUsePdfContext(e.target.checked)}
              className="sr-only"
            />
            <div className={`w-9 h-5 rounded-full transition-colors ${usePdfContext ? 'bg-blue-500' : 'bg-white/10'}`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow absolute top-0.5 transition-transform ${usePdfContext ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <FileText size={13} className={usePdfContext ? 'text-blue-400' : 'text-slate-500'} />
            <span className={usePdfContext ? 'text-slate-200' : 'text-slate-400'}>PDF Context</span>
          </div>
        </label>
      </div>

      {/* ── Chat History ─────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="flex items-center gap-2 px-2 mb-2">
          <Clock size={12} className="text-slate-500" />
          <span className="text-xs text-slate-500 uppercase tracking-wider">History</span>
          <button
            onClick={loadSessions}
            className="ml-auto text-xs text-slate-500 hover:text-blue-400 transition-colors"
          >
            Refresh
          </button>
        </div>

        {sessions.length === 0 ? (
          <div className="text-center py-6">
            <MessageSquare size={28} className="text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-500">No conversations yet</p>
          </div>
        ) : (
          <div className="space-y-1">
            {sessions.map(session => (
              <div
                key={session.session_id}
                className={`group flex items-start gap-2 p-2.5 rounded-xl cursor-pointer transition-all
                  ${session.session_id === sessionId
                    ? 'bg-blue-500/15 border border-blue-500/30'
                    : 'hover:bg-white/5 border border-transparent'}`}
                onClick={() => switchSession(session.session_id)}
              >
                <MessageSquare size={14} className="text-slate-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-300 truncate font-medium">
                    {session.last_message || 'Empty conversation'}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-slate-500">{formatTime(session.updated_at)}</span>
                    <span className="text-xs text-slate-600">·</span>
                    <span className="text-xs text-slate-500">{session.message_count} msgs</span>
                  </div>
                </div>
                <button
                  onClick={e => { e.stopPropagation(); clearSession(session.session_id); }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 text-slate-500 transition-all rounded-lg hover:bg-red-500/10"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Footer ─────────────────────────────────────────── */}
      <div className="p-4 border-t border-white/10">
        <p className="text-xs text-slate-500 text-center">
          Session: <span className="text-blue-400 font-mono">{sessionId.slice(-8)}</span>
        </p>
      </div>
    </aside>
  );
}
