/**
 * TypingIndicator Component
 * =========================
 * Animated "..." indicator shown while waiting for the AI response.
 */

import { Bot } from 'lucide-react';

export default function TypingIndicator() {
  return (
    <div className="flex gap-3 mb-4 message-enter">
      {/* Bot avatar */}
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-violet-700 flex-shrink-0 flex items-center justify-center shadow-lg shadow-violet-500/30">
        <Bot size={15} className="text-white" />
      </div>

      {/* Animated dots */}
      <div className="glass-card px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5 h-10">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="text-xs text-slate-500 ml-1">Thinking...</span>
      </div>
    </div>
  );
}
