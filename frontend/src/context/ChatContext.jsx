/**
 * Chat Context
 * ============
 * Global state management for the chatbot using React Context.
 * Provides: sessions, messages, loading state, and actions to all components.
 */

import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import {
  sendChatMessage,
  getAllSessions,
  getSessionHistory,
  deleteSession,
} from '../api/client';

// Create the context
const ChatContext = createContext(null);

// ─── Provider Component ────────────────────────────────────────────────────────
export function ChatProvider({ children }) {
  // Current session ID (unique per conversation) - persisted in localStorage
  const [sessionId, setSessionId] = useState(() => {
    const saved = localStorage.getItem('chatSessionId');
    if (saved) return saved;
    const newId = `session_${uuidv4()}`;
    localStorage.setItem('chatSessionId', newId);
    return newId;
  });
  
  // All messages in the current session: [{role, content, timestamp, id}]
  const [messages, setMessages]   = useState([]);
  
  // All sessions loaded from MongoDB
  const [sessions, setSessions]   = useState([]);
  
  // Whether we're waiting for the AI to respond
  const [isLoading, setIsLoading] = useState(false);
  
  // Currently selected language
  const [language, setLanguage]   = useState('en');
  
  // Whether to use RAG (PDF context) for the next message
  const [usePdfContext, setUsePdfContext] = useState(false);

  // Auto-scroll ref — attached to the bottom of the chat window
  const messagesEndRef = useRef(null);


  /** Scroll the chat to the latest message */
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);


  /**
   * Send a message to the AI.
   * Optimistically adds the user message to the UI before the response arrives.
   */
  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isLoading) return;

    const userMsg = {
      id: uuidv4(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };

    // Show user message immediately (optimistic UI)
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setTimeout(scrollToBottom, 50);

    try {
      const data = await sendChatMessage(sessionId, text, language, usePdfContext);
      
      const aiMsg = {
        id: uuidv4(),
        role: 'assistant',
        content: data.response,
        sources: data.sources || [],
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, aiMsg]);
      setTimeout(scrollToBottom, 50);
    } catch (err) {
      toast.error(`Failed to get response: ${err.message}`);
      // Show error in chat
      setMessages(prev => [...prev, {
        id: uuidv4(),
        role: 'assistant',
        content: `⚠️ Error: ${err.message}`,
        isError: true,
        timestamp: new Date().toISOString(),
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, language, usePdfContext, isLoading, scrollToBottom]);


  /** Start a brand new conversation */
  const newConversation = useCallback(() => {
    const newId = `session_${uuidv4()}`;
    setSessionId(newId);
    localStorage.setItem('chatSessionId', newId);
    setMessages([]);
    setUsePdfContext(false);
    toast.success('New conversation started!');
  }, []);


  /** Load sessions from MongoDB for the sidebar */
  const loadSessions = useCallback(async () => {
    try {
      const data = await getAllSessions();
      setSessions(data.sessions || []);
    } catch (err) {
      console.error('Failed to load sessions:', err);
    }
  }, []);


  /** Switch to an existing session and load its history */
  const switchSession = useCallback(async (id) => {
    setSessionId(id);
    localStorage.setItem('chatSessionId', id);
    setMessages([]);
    setIsLoading(true);
    try {
      const data = await getSessionHistory(id, 50);
      const formattedMessages = (data.messages || []).map(m => ({
        id: uuidv4(),
        role: m.role,
        content: m.content,
        timestamp: m.timestamp,
      }));
      setMessages(formattedMessages);
      setTimeout(scrollToBottom, 100);
    } catch (err) {
      toast.error('Failed to load conversation history');
    } finally {
      setIsLoading(false);
    }
  }, [scrollToBottom]);


  /** Delete a session from MongoDB */
  const clearSession = useCallback(async (id) => {
    try {
      await deleteSession(id);
      if (id === sessionId) {
        newConversation();
      }
      await loadSessions();
      toast.success('Conversation deleted');
    } catch (err) {
      toast.error('Failed to delete conversation');
    }
  }, [sessionId, newConversation, loadSessions]);


  /** Add a message directly (used by voice chat) */
  const addMessage = useCallback((role, content, extras = {}) => {
    setMessages(prev => [...prev, {
      id: uuidv4(),
      role,
      content,
      timestamp: new Date().toISOString(),
      ...extras,
    }]);
    setTimeout(scrollToBottom, 50);
  }, [scrollToBottom]);


  const value = {
    sessionId,
    messages,
    sessions,
    isLoading,
    language,
    usePdfContext,
    messagesEndRef,
    setLanguage,
    setUsePdfContext,
    sendMessage,
    newConversation,
    loadSessions,
    switchSession,
    clearSession,
    addMessage,
    scrollToBottom,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

// Custom hook for consuming the context
export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used inside ChatProvider');
  return ctx;
}
