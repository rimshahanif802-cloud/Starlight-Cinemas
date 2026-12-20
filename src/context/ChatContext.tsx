import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  clearStoredChatHistory,
  getChatSessionId,
  getWebhookUrl,
  loadStoredChatHistory,
  resetChatSessionId,
  saveStoredChatHistory,
  sendN8nMessage,
  type N8nChatResult,
} from '../lib/n8n';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  content: string;
  timestamp: string;
  troubleshooting?: string[];
  reportedTools?: string[];
  durationMs?: number;
}

interface ChatContextValue {
  sessionId: string;
  messages: ChatMessage[];
  isSending: boolean;
  draftInput: string;
  setDraftInput: (value: string) => void;
  sendMessage: (text: string) => Promise<boolean>;
  startNewChat: () => void;
  clearConversation: () => void;
  lastError: N8nChatResult | null;
  dismissError: () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

function createMessageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [sessionId, setSessionId] = useState<string>(() => getChatSessionId());
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadStoredChatHistory<ChatMessage>());
  const [isSending, setIsSending] = useState<boolean>(false);
  const [draftInput, setDraftInput] = useState<string>('');
  const [lastError, setLastError] = useState<N8nChatResult | null>(null);

  // Synchronous ref guard prevents duplicate rapid clicks before React state flushes
  const inFlightRef = useRef<boolean>(false);

  useEffect(() => {
    saveStoredChatHistory(messages);
  }, [messages]);

  const sendMessage = useCallback(
    async (rawText: string): Promise<boolean> => {
      const text = rawText.trim();
      if (!text || inFlightRef.current) {
        return false;
      }

      inFlightRef.current = true;
      setIsSending(true);
      setLastError(null);

      const userMessage: ChatMessage = {
        id: createMessageId(),
        role: 'user',
        content: text,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMessage]);

      const activeSession = sessionId || getChatSessionId();
      const result = await sendN8nMessage({
        sessionId: activeSession,
        chatInput: text,
        webhookUrl: getWebhookUrl(),
      });

      if (result.ok) {
        const assistantMessage: ChatMessage = {
          id: createMessageId(),
          role: 'assistant',
          content: result.text,
          timestamp: new Date().toISOString(),
          reportedTools: result.reportedTools,
          durationMs: result.durationMs,
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        setLastError(result);
        const errorMessage: ChatMessage = {
          id: createMessageId(),
          role: 'error',
          content:
            result.errorMessage ||
            'Unable to reach the Starlight Cinema backend. Please verify your connection and try again.',
          timestamp: new Date().toISOString(),
          troubleshooting: result.troubleshooting,
          durationMs: result.durationMs,
        };
        setMessages((prev) => [...prev, errorMessage]);
      }

      inFlightRef.current = false;
      setIsSending(false);
      return result.ok;
    },
    [sessionId],
  );

  const startNewChat = useCallback(() => {
    if (inFlightRef.current) return;
    const newSession = resetChatSessionId();
    setSessionId(newSession);
    setMessages([]);
    setLastError(null);
    setDraftInput('');
    clearStoredChatHistory();
  }, []);

  const clearConversation = useCallback(() => {
    if (inFlightRef.current) return;
    setMessages([]);
    setLastError(null);
    clearStoredChatHistory();
  }, []);

  const dismissError = useCallback(() => setLastError(null), []);

  return (
    <ChatContext.Provider
      value={{
        sessionId,
        messages,
        isSending,
        draftInput,
        setDraftInput,
        sendMessage,
        startNewChat,
        clearConversation,
        lastError,
        dismissError,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return ctx;
}
