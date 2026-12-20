import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Send,
  RotateCcw,
  Trash2,
  AlertCircle,
  Server,
  Clock,
  Film,
  Ticket,
  DollarSign,
  CalendarClock,
  Popcorn,
  Info,
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { CINEMA_ASSETS } from '../lib/assets';
import { detectTextDirection } from '../lib/direction';
import { CinemaImage } from '../components/CinemaImage';
import { SafeMarkdown } from '../components/SafeMarkdown';

const QUICK_ACTIONS = [
  {
    label: 'Show Available Movies',
    prompt: 'Please show me the currently available movies at Starlight Cinema.',
    icon: Film,
  },
  {
    label: 'Book Movie Tickets',
    prompt: 'I would like to book movie tickets at Starlight Cinema.',
    icon: Ticket,
  },
  {
    label: 'Ticket Prices',
    prompt: 'What are the current ticket prices at Starlight Cinema?',
    icon: DollarSign,
  },
  {
    label: 'Showtimes',
    prompt: 'What are the available movie showtimes?',
    icon: CalendarClock,
  },
  {
    label: 'Snacks and Combos',
    prompt: 'What snacks and combos are available at Starlight Cinema?',
    icon: Popcorn,
  },
  {
    label: 'Cinema Information',
    prompt: 'Please share general information about Starlight Cinema, its location in Islamabad, and policies.',
    icon: Info,
  },
] as const;

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function ChatbotPage() {
  const {
    sessionId,
    messages,
    isSending,
    draftInput,
    setDraftInput,
    sendMessage,
    startNewChat,
    clearConversation,
  } = useChat();

  const [searchParams, setSearchParams] = useSearchParams();
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmNewChat, setConfirmNewChat] = useState(false);

  const endRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Safely prefill prompt when redirected from /services write-service cards (never auto-sends)
  useEffect(() => {
    const incomingPrompt = searchParams.get('prompt');
    if (incomingPrompt && incomingPrompt.trim().length > 0) {
      setDraftInput(incomingPrompt.trim());
      searchParams.delete('prompt');
      setSearchParams(searchParams, { replace: true });
      textareaRef.current?.focus();
    }
  }, [searchParams, setSearchParams, setDraftInput]);

  // Smooth auto-scroll on new message or typing indicator change
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isSending]);

  // Reset inline confirmations after brief inactivity
  useEffect(() => {
    if (!confirmClear) return;
    const t = window.setTimeout(() => setConfirmClear(false), 5000);
    return () => window.clearTimeout(t);
  }, [confirmClear]);

  useEffect(() => {
    if (!confirmNewChat) return;
    const t = window.setTimeout(() => setConfirmNewChat(false), 5000);
    return () => window.clearTimeout(t);
  }, [confirmNewChat]);

  const inputDirection = detectTextDirection(draftInput);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!draftInput.trim() || isSending) return;
    const toSend = draftInput;
    setDraftInput('');
    await sendMessage(toSend);
    textareaRef.current?.focus();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (draftInput.trim() && !isSending) {
        void handleSubmit(e as unknown as FormEvent);
      }
    }
  }

  async function handleQuickAction(prompt: string) {
    if (isSending) return;
    await sendMessage(prompt);
  }

  function handleClearClick() {
    if (messages.length === 0 || isSending) return;
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearConversation();
    setConfirmClear(false);
  }

  function handleNewChatClick() {
    if (isSending) return;
    if (messages.length > 0 && !confirmNewChat) {
      setConfirmNewChat(true);
      return;
    }
    startNewChat();
    setConfirmNewChat(false);
    textareaRef.current?.focus();
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] h-[calc(100vh-4rem)] flex flex-col bg-[#0B1120]">
      {/* Assistant Workspace Header */}
      <div className="shrink-0 border-b border-[#F8FAFC]/8 bg-[#111827]/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-[#D4AF37]/45 shrink-0 bg-[#0B1120]">
              <CinemaImage
                src={CINEMA_ASSETS.aiAvatar}
                alt="Starlight AI Assistant emblem"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[#F8FAFC] leading-tight truncate">
                Starlight AI Assistant
              </h1>
              <p className="text-xs text-[#94A3B8] truncate">
                English · اردو · Roman Urdu
                <span className="hidden sm:inline" aria-hidden="true"> · </span>
                <span className="hidden sm:inline font-mono-tech text-[11px] text-[#94A3B8]/85">
                  Session {sessionId.slice(0, 8)}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleClearClick}
              disabled={messages.length === 0 || isSending}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#F8FAFC]/12 text-[#CBD5E1] hover:text-[#F8FAFC] hover:border-[#F8FAFC]/25 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {confirmClear ? 'Confirm Clear' : 'Clear'}
            </button>

            <button
              type="button"
              onClick={handleNewChatClick}
              disabled={isSending}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#D4AF37]/40 text-[#E5C76B] hover:bg-[#D4AF37]/10 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {confirmNewChat ? 'Start Fresh?' : 'New Chat'}
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Conversation Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {messages.length === 0 ? (
            <div className="py-6 sm:py-10 max-w-2xl mx-auto text-center">
              <div className="w-16 h-16 mx-auto rounded-full overflow-hidden border border-[#D4AF37]/45 bg-[#111827] mb-5">
                <CinemaImage
                  src={CINEMA_ASSETS.aiAvatar}
                  alt="Starlight AI Assistant"
                  className="w-full h-full object-cover"
                />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F8FAFC]">
                How may we assist you tonight?
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] text-[#94A3B8] leading-relaxed">
                Ask about current films, showtimes, ticket prices, snacks, or cinema information in
                English, Urdu, or Roman Urdu. All responses come directly from the Starlight Cinema
                n8n AI Agent and connected MCP tools.
              </p>

              {/* Quick Actions Grid on Empty State */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-left">
                {QUICK_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.label}
                      type="button"
                      disabled={isSending}
                      onClick={() => void handleQuickAction(action.prompt)}
                      className="group p-4 rounded-lg bg-[#111827] border border-[#F8FAFC]/10 hover:border-[#D4AF37]/50 hover:bg-[#161F33] text-left transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                    >
                      <Icon className="w-4 h-4 text-[#D4AF37] mb-2" strokeWidth={1.7} />
                      <p className="text-sm font-medium text-[#F8FAFC] group-hover:text-[#E5C76B] transition-colors">
                        {action.label}
                      </p>
                    </button>
                  );
                })}
              </div>

              <p className="mt-6 text-xs text-[#94A3B8]">
                Want to explore the backend architecture or test read-only MCP services separately?{' '}
                <Link to="/services" className="text-[#D4AF37] underline underline-offset-2 hover:text-[#E5C76B]">
                  Open MCP Services
                </Link>
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {messages.map((msg) => {
                if (msg.role === 'user') {
                  const dir = detectTextDirection(msg.content);
                  const isRtl = dir === 'rtl';
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] sm:max-w-[75%]">
                        <div
                          dir={dir}
                          className={`px-4 py-3 rounded-2xl rounded-tr-sm bg-[#D4AF37] text-[#0B1120] text-[15px] leading-relaxed font-medium whitespace-pre-wrap break-words ${
                            isRtl ? 'rtl-urdu text-[16px]' : ''
                          }`}
                        >
                          {msg.content}
                        </div>
                        <div className="mt-1.5 flex items-center justify-end gap-1.5 text-[11px] text-[#94A3B8] tabular-nums">
                          <span>You</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatTimestamp(msg.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  );
                }

                if (msg.role === 'error') {
                  return (
                    <div key={msg.id} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#7F1D1D]/40 border border-[#EF4444]/40 flex items-center justify-center shrink-0 mt-0.5">
                        <AlertCircle className="w-4 h-4 text-[#FCA5A5]" />
                      </div>
                      <div className="max-w-[88%] sm:max-w-[80%] bg-[#1F1215] border border-[#EF4444]/35 rounded-2xl rounded-tl-sm px-4 py-3.5 text-[#FECACA]">
                        <p className="text-sm font-semibold text-[#FEE2E2]">
                          Backend connection error
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-[#FECACA]">
                          {msg.content}
                        </p>
                        {msg.troubleshooting && msg.troubleshooting.length > 0 && (
                          <ul className="mt-2.5 pl-4 list-disc space-y-1 text-xs text-[#FCA5A5]">
                            {msg.troubleshooting.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ul>
                        )}
                        <div className="mt-2.5 flex items-center justify-between gap-4 text-[11px] text-[#FCA5A5]/80 tabular-nums">
                          <span>No automatic retry was performed to prevent duplicate bookings.</span>
                          <span>{formatTimestamp(msg.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full overflow-hidden border border-[#D4AF37]/40 shrink-0 mt-0.5 bg-[#111827]">
                      <CinemaImage
                        src={CINEMA_ASSETS.aiAvatar}
                        alt="Starlight AI Assistant"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="max-w-[88%] sm:max-w-[80%] min-w-0">
                      <div className="px-4 py-3.5 rounded-2xl rounded-tl-sm bg-[#111827] border border-[#F8FAFC]/10 text-[#E2E8F0]">
                        <SafeMarkdown content={msg.content} />
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#94A3B8] tabular-nums">
                        <span>Starlight AI Assistant</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatTimestamp(msg.timestamp)}</span>
                        {msg.durationMs !== undefined && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {(msg.durationMs / 1000).toFixed(1)}s
                            </span>
                          </>
                        )}
                        {msg.reportedTools && msg.reportedTools.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[#D4AF37]">
                              <Server className="w-3 h-3" />
                              {msg.reportedTools.join(', ')}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Typing Indicator */}
              {isSending && (
                <div className="flex items-start gap-3" aria-live="polite" aria-label="Assistant is responding">
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-[#D4AF37]/40 shrink-0 mt-0.5 bg-[#111827]">
                    <CinemaImage
                      src={CINEMA_ASSETS.aiAvatar}
                      alt="Starlight AI Assistant"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="px-4 py-3.5 rounded-2xl rounded-tl-sm bg-[#111827] border border-[#F8FAFC]/10 flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-bounce" />
                    </div>
                    <span className="text-xs text-[#94A3B8] ml-1.5">
                      Waiting for Starlight AI Agent...
                    </span>
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sticky Composer + Quick-Action Bar */}
      <div className="shrink-0 border-t border-[#F8FAFC]/8 bg-[#0B1120]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3">
          {/* Compact Quick-Action Bar when conversation is active */}
          {messages.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2.5 mb-2.5 border-b border-[#F8FAFC]/6 no-scrollbar">
              {QUICK_ACTIONS.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  disabled={isSending}
                  onClick={() => void handleQuickAction(action.prompt)}
                  className="px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-[#D4AF37] bg-[#111827] border border-[#F8FAFC]/10 hover:border-[#D4AF37]/40 rounded-md whitespace-nowrap shrink-0 disabled:opacity-40 transition-colors"
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="flex items-end gap-2.5">
            <div className="flex-1 min-w-0">
              <label htmlFor="chat-input" className="sr-only">
                Message Starlight AI Assistant
              </label>
              <textarea
                ref={textareaRef}
                id="chat-input"
                rows={1}
                dir={inputDirection}
                value={draftInput}
                disabled={isSending}
                onChange={(e) => setDraftInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask in English, اردو, or Roman Urdu..."
                className={`w-full resize-none bg-[#111827] border border-[#F8FAFC]/15 focus:border-[#D4AF37] rounded-lg px-4 py-3 text-[15px] text-[#F8FAFC] placeholder:text-[#94A3B8]/70 focus:outline-none focus:ring-1 focus:ring-[#D4AF37] disabled:opacity-60 max-h-36 ${
                  inputDirection === 'rtl' ? 'rtl-urdu text-[16px]' : ''
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={isSending || !draftInput.trim()}
              aria-label="Send message"
              className="inline-flex items-center justify-center gap-2 px-5 h-[48px] text-sm font-semibold text-[#0B1120] bg-[#D4AF37] hover:bg-[#E5C76B] disabled:bg-[#2A3447] disabled:text-[#94A3B8] rounded-lg transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1120] focus-visible:ring-[#D4AF37]"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>

          <p className="mt-2 text-[11px] text-[#94A3B8]/80 text-center sm:text-left">
            Conversations are saved for this browser session. Confirm final details with the AI Assistant before any booking is created.
          </p>
        </div>
      </div>
    </div>
  );
}
