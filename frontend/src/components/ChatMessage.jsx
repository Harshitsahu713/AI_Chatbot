/**
 * ChatMessage Component
 * =====================
 * Renders a single message bubble (user or assistant).
 * Assistant messages support Markdown rendering.
 */

import ReactMarkdown from 'react-markdown';
import { Bot, User, AlertTriangle, ExternalLink } from 'lucide-react';

export default function ChatMessage({ message }) {
  const isUser      = message.role === 'user';
  const isError     = message.isError;
  const hasSources  = message.sources && message.sources.length > 0;

  const formatTime = (ts) => {
    if (!ts) return '';
    try { return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
    catch { return ''; }
  };

  return (
    <div className={`message-enter flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} mb-4`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center shadow-lg
        ${isUser
          ? 'bg-gradient-to-br from-blue-500 to-blue-600 shadow-blue-500/30'
          : isError
            ? 'bg-gradient-to-br from-red-500 to-red-600'
            : 'bg-gradient-to-br from-violet-500 to-violet-700 shadow-violet-500/30'
        }`}
      >
        {isUser
          ? <User size={15} className="text-white" />
          : isError
            ? <AlertTriangle size={15} className="text-white" />
            : <Bot size={15} className="text-white" />
        }
      </div>

      {/* Bubble */}
      <div className={`max-w-[78%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed
          ${isUser
            ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-tr-sm shadow-lg shadow-blue-500/20'
            : isError
              ? 'bg-red-500/10 border border-red-500/30 text-red-300 rounded-tl-sm'
              : 'glass-card text-slate-200 rounded-tl-sm'
          }`}
        >
          {isUser ? (
            /* User messages: plain text */
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          ) : (
            /* Assistant messages: Markdown */
            <ReactMarkdown
              className="prose prose-invert prose-sm max-w-none
                prose-p:my-1 prose-p:leading-relaxed
                prose-code:bg-white/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-blue-300 prose-code:text-xs
                prose-pre:bg-black/40 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-xl prose-pre:p-3
                prose-h1:text-base prose-h2:text-sm prose-h3:text-sm
                prose-ul:my-1 prose-li:my-0.5
                prose-strong:text-white"
            >
              {message.content}
            </ReactMarkdown>
          )}
        </div>

        {/* PDF Sources */}
        {hasSources && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {message.sources.map((src, i) => (
              <span key={i} className="flex items-center gap-1 text-xs text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full">
                <ExternalLink size={9} />
                {src}
              </span>
            ))}
          </div>
        )}

        {/* Timestamp */}
        <span className="text-xs text-slate-600 mt-1 px-1">{formatTime(message.timestamp)}</span>
      </div>
    </div>
  );
}
