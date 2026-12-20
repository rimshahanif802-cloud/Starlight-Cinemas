import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  FileSpreadsheet,
  Ticket,
  Calendar,
  Mail,
  Calculator,
  Database,
  BookOpen,
  Search,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
  Settings2,
  Wifi,
  Clock,
  Server,
} from 'lucide-react';
import {
  DEFAULT_N8N_WEBHOOK_URL,
  getServiceSessionId,
  getWebhookUrl,
  resetServiceSessionId,
  sendN8nMessage,
  setWebhookUrl,
  type N8nChatResult,
} from '../lib/n8n';
import { ArchitectureDiagram } from '../components/ArchitectureDiagram';
import { SafeMarkdown } from '../components/SafeMarkdown';
import { Footer } from '../components/Footer';

type ServiceMode = 'read' | 'write-redirect';

interface McpServiceItem {
  id: string;
  name: string;
  technology: string;
  description: string;
  mode: ServiceMode;
  icon: typeof FileSpreadsheet;
  defaultQuery?: string;
  queryPlaceholder?: string;
  redirectPrompt?: string;
}

const MCP_SERVICES: McpServiceItem[] = [
  {
    id: 'movie-listings',
    name: 'Movie Listings',
    technology: 'Google Sheets',
    description:
      'Reads the current movie roster, genres, schedules, and listing details directly from the Starlight Cinema Google Sheet.',
    mode: 'read',
    icon: FileSpreadsheet,
    defaultQuery: 'Please list all currently available movies and their showtimes from Google Sheets.',
    queryPlaceholder: 'Ask about available movies, genres, or showtimes...',
  },
  {
    id: 'ticket-booking',
    name: 'Ticket Booking',
    technology: 'Google Sheets',
    description:
      'Records confirmed customer reservations with movie selection, ticket count, snacks, total bill, and contact details.',
    mode: 'write-redirect',
    icon: Ticket,
    redirectPrompt: 'I would like to book movie tickets at Starlight Cinema.',
  },
  {
    id: 'booking-calendar',
    name: 'Booking Calendar',
    technology: 'Google Calendar',
    description:
      'Creates a calendar event for a confirmed screening once a customer approves their booking details inside the assistant flow.',
    mode: 'write-redirect',
    icon: Calendar,
    redirectPrompt: 'I would like to book movie tickets and have the show added to my calendar.',
  },
  {
    id: 'email-confirmation',
    name: 'Email Confirmation',
    technology: 'Gmail',
    description:
      'Dispatches a booking confirmation email with screening details only after customer review and explicit booking confirmation.',
    mode: 'write-redirect',
    icon: Mail,
    redirectPrompt: 'I want to book movie tickets and receive an email confirmation.',
  },
  {
    id: 'bill-calculation',
    name: 'Bill Calculation',
    technology: 'Calculator',
    description:
      'Performs accurate arithmetic for multi-ticket subtotals, refreshment combos, and final payable amounts.',
    mode: 'read',
    icon: Calculator,
    defaultQuery: 'Please explain ticket prices and calculate the total cost for 2 standard tickets using current Starlight Cinema rates.',
    queryPlaceholder: 'Enter a price calculation question (no booking will be saved)...',
  },
  {
    id: 'cinema-knowledge-base',
    name: 'Cinema Knowledge Base',
    technology: 'RAG and Vector Store',
    description:
      'Retrieves policies, venue details, FAQs, and snacks information indexed via OpenAI Embeddings and Google Drive documents.',
    mode: 'read',
    icon: Database,
    defaultQuery: 'Using the Starlight Cinema knowledge base, share key information about the cinema location, policies, and available facilities.',
    queryPlaceholder: 'Ask about Starlight Cinema policies, location, snacks, or FAQs...',
  },
  {
    id: 'movie-information',
    name: 'Movie Information',
    technology: 'Wikipedia',
    description:
      'Looks up encyclopedic background such as directors, cast, release context, and film summaries without leaving the workflow.',
    mode: 'read',
    icon: BookOpen,
    defaultQuery: 'Use Wikipedia to share a brief summary and director details for the movie Interstellar.',
    queryPlaceholder: 'Ask for factual film background (e.g., cast, director, synopsis)...',
  },
  {
    id: 'movie-reviews-research',
    name: 'Movie Reviews and Research',
    technology: 'Web Search',
    description:
      'Searches the web for recent audience reception, ratings context, and external film research when requested.',
    mode: 'read',
    icon: Search,
    defaultQuery: 'Search for brief audience and critic reception highlights for the film Dune: Part Two.',
    queryPlaceholder: 'Ask for reviews or general film research...',
  },
];

type ConnectionState = 'idle' | 'testing' | 'connected' | 'error';

export function ServicesPage() {
  const [serviceSessionId, setServiceSessionId] = useState<string>(() => getServiceSessionId());
  const [webhookInput, setWebhookInput] = useState<string>(() => getWebhookUrl());
  const [showConfig, setShowConfig] = useState(false);

  // Real connection test state (never hardcoded online)
  const [connectionState, setConnectionState] = useState<ConnectionState>('idle');
  const [connectionResult, setConnectionResult] = useState<N8nChatResult | null>(null);

  // Active read-only service tester
  const [activeService, setActiveService] = useState<McpServiceItem>(MCP_SERVICES[0]);
  const [serviceQuery, setServiceQuery] = useState<string>(MCP_SERVICES[0].defaultQuery || '');
  const [isRunningService, setIsRunningService] = useState(false);
  const [serviceResult, setServiceResult] = useState<{
    serviceName: string;
    query: string;
    result: N8nChatResult;
    timestamp: string;
  } | null>(null);

  const inFlightRef = useRef(false);
  const testerRef = useRef<HTMLDivElement | null>(null);

  function handleSaveWebhook(e: FormEvent) {
    e.preventDefault();
    setWebhookUrl(webhookInput);
    setWebhookInput(getWebhookUrl());
    setConnectionState('idle');
    setConnectionResult(null);
  }

  function handleResetWebhook() {
    setWebhookUrl(DEFAULT_N8N_WEBHOOK_URL);
    setWebhookInput(DEFAULT_N8N_WEBHOOK_URL);
    setConnectionState('idle');
    setConnectionResult(null);
  }

  function handleResetServiceSession() {
    if (isRunningService || connectionState === 'testing') return;
    setServiceSessionId(resetServiceSessionId());
    setServiceResult(null);
  }

  async function handleTestConnection() {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setConnectionState('testing');
    setConnectionResult(null);

    const res = await sendN8nMessage({
      sessionId: serviceSessionId,
      chatInput: 'Hello! Please briefly share general information about Starlight Cinema in Islamabad. (Read-only connection check; do not create any booking.)',
      webhookUrl: getWebhookUrl(),
    });

    setConnectionResult(res);
    setConnectionState(res.ok ? 'connected' : 'error');
    inFlightRef.current = false;
  }

  function handleSelectReadService(service: McpServiceItem) {
    setActiveService(service);
    setServiceQuery(service.defaultQuery || '');
    testerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function handleRunServiceQuery(e: FormEvent) {
    e.preventDefault();
    const trimmed = serviceQuery.trim();
    if (!trimmed || inFlightRef.current) return;

    inFlightRef.current = true;
    setIsRunningService(true);

    const res = await sendN8nMessage({
      sessionId: serviceSessionId,
      chatInput: trimmed,
      webhookUrl: getWebhookUrl(),
    });

    setServiceResult({
      serviceName: activeService.name,
      query: trimmed,
      result: res,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    if (res.ok) {
      setConnectionState('connected');
      setConnectionResult(res);
    } else {
      setConnectionState('error');
      setConnectionResult(res);
    }

    inFlightRef.current = false;
    setIsRunningService(false);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1120]">
      <main className="flex-1">
        {/* Page Header */}
        <section className="border-b border-[#F8FAFC]/8 bg-[#111827]/45">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-16">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#D4AF37] mb-2">
                  Backend Capabilities · Separate Service Session
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#F8FAFC] leading-tight">
                  MCP Server Services
                </h1>
                <p className="mt-4 text-base text-[#94A3B8] leading-relaxed">
                  Explore the eight tools connected to our Starlight Cinema MCP Server. Read-only
                  queries route through the same production n8n AI Agent using an isolated service
                  session so ongoing customer bookings remain uninterrupted.
                </p>
              </div>

              {/* Live Connection Test Box */}
              <div className="bg-[#0B1120] border border-[#F8FAFC]/12 rounded-xl p-5 w-full lg:w-[390px] shrink-0">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#94A3B8]">n8n Webhook Status</p>
                    <p className="mt-1 text-sm font-semibold text-[#F8FAFC] flex items-center gap-2">
                      {connectionState === 'idle' && (
                        <>
                          <Wifi className="w-4 h-4 text-[#94A3B8]" />
                          <span>Not tested yet</span>
                        </>
                      )}
                      {connectionState === 'testing' && (
                        <>
                          <Loader2 className="w-4 h-4 text-[#D4AF37] animate-spin" />
                          <span>Testing connection...</span>
                        </>
                      )}
                      {connectionState === 'connected' && (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
                          <span>Connected</span>
                          {connectionResult?.durationMs !== undefined && (
                            <span className="text-xs font-normal text-[#94A3B8] tabular-nums">
                              · {(connectionResult.durationMs / 1000).toFixed(1)}s
                            </span>
                          )}
                        </>
                      )}
                      {connectionState === 'error' && (
                        <>
                          <AlertCircle className="w-4 h-4 text-[#F87171]" />
                          <span>Connection failed</span>
                        </>
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowConfig((prev) => !prev)}
                    aria-expanded={showConfig}
                    aria-label="Configure webhook endpoint"
                    className="p-2 rounded-md border border-[#F8FAFC]/12 text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#D4AF37]/50 transition-colors"
                  >
                    <Settings2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={connectionState === 'testing' || isRunningService}
                    onClick={() => void handleTestConnection()}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B1120] bg-[#D4AF37] hover:bg-[#E5C76B] disabled:opacity-50 rounded-md transition-colors whitespace-nowrap"
                  >
                    <Wifi className="w-3.5 h-3.5" />
                    Test Connection
                  </button>
                  <button
                    type="button"
                    disabled={connectionState === 'testing' || isRunningService}
                    onClick={handleResetServiceSession}
                    title="Start a new isolated service-testing session ID"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#CBD5E1] border border-[#F8FAFC]/12 hover:border-[#F8FAFC]/30 rounded-md transition-colors whitespace-nowrap disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    New Session
                  </button>
                </div>

                <p className="mt-2.5 text-[11px] text-[#94A3B8] font-mono-tech truncate">
                  Service session: {serviceSessionId.slice(0, 14)}…
                </p>

                {connectionState === 'error' && connectionResult?.errorMessage && (
                  <p className="mt-2.5 text-xs text-[#FCA5A5] leading-relaxed">
                    {connectionResult.errorMessage}
                  </p>
                )}

                {showConfig && (
                  <form onSubmit={handleSaveWebhook} className="mt-4 pt-4 border-t border-[#F8FAFC]/10 space-y-2.5">
                    <label htmlFor="webhook-url-input" className="block text-xs font-medium text-[#CBD5E1]">
                      n8n Chat Trigger Webhook URL
                    </label>
                    <input
                      id="webhook-url-input"
                      type="url"
                      required
                      value={webhookInput}
                      onChange={(e) => setWebhookInput(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono-tech bg-[#111827] border border-[#F8FAFC]/15 focus:border-[#D4AF37] rounded-md text-[#F8FAFC] focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="px-3 py-1.5 text-xs font-medium bg-[#161F33] border border-[#D4AF37]/40 text-[#E5C76B] rounded-md hover:bg-[#D4AF37]/10"
                      >
                        Save URL
                      </button>
                      <button
                        type="button"
                        onClick={handleResetWebhook}
                        className="px-3 py-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC]"
                      >
                        Reset default
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Service Cards Grid */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F8FAFC]">
                Connected MCP Tools
              </h2>
              <p className="mt-1.5 text-sm text-[#94A3B8]">
                Read-only services can be queried directly below. Write operations redirect safely to the AI Assistant booking flow.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {MCP_SERVICES.map((service) => {
              const Icon = service.icon;
              const isSelected = service.mode === 'read' && activeService.id === service.id;

              return (
                <article
                  key={service.id}
                  className={`flex flex-col justify-between bg-[#111827] border rounded-xl p-5 transition-colors ${
                    isSelected
                      ? 'border-[#D4AF37]/70 bg-[#161F33]'
                      : 'border-[#F8FAFC]/10 hover:border-[#F8FAFC]/25'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <Icon className="w-5 h-5 text-[#D4AF37] shrink-0" strokeWidth={1.65} />
                      <span className="text-[11px] text-[#94A3B8]">
                        {service.mode === 'read' ? 'Read-only' : 'Booking flow'}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-[#D4AF37] mb-1">
                      {service.technology}
                    </p>
                    <h3 className="text-base font-semibold text-[#F8FAFC] leading-snug">
                      {service.name}
                    </h3>
                    <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#F8FAFC]/8">
                    {service.mode === 'read' ? (
                      <button
                        type="button"
                        onClick={() => handleSelectReadService(service)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md bg-[#0B1120] border border-[#D4AF37]/40 text-[#E5C76B] hover:bg-[#D4AF37] hover:text-[#0B1120] transition-colors whitespace-nowrap"
                      >
                        Test Service
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <Link
                        to={`/chatbot?prompt=${encodeURIComponent(service.redirectPrompt || '')}`}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md bg-[#0B1120] border border-[#F8FAFC]/15 text-[#F8FAFC] hover:border-[#D4AF37]/60 hover:text-[#E5C76B] transition-colors whitespace-nowrap"
                      >
                        Open Booking Chat
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Dedicated Read-Only Service Query & Result Panel */}
        <section ref={testerRef} className="max-w-7xl mx-auto px-5 sm:px-8 pb-16 scroll-mt-20">
          <div className="bg-[#111827] border border-[#F8FAFC]/10 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Query Form Column */}
            <div className="lg:col-span-5 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-[#F8FAFC]/10 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#D4AF37] mb-1.5">
                  {activeService.technology} · Read-only Query
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
                  {activeService.name}
                </h2>
                <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                  Submits your query directly to the production n8n Chat Trigger webhook using the
                  isolated service-testing session. No booking records, calendar events, or emails
                  are created from this panel.
                </p>

                <form onSubmit={(e) => void handleRunServiceQuery(e)} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="service-query-input"
                      className="block text-xs font-medium text-[#CBD5E1] mb-2"
                    >
                      Query Prompt
                    </label>
                    <textarea
                      id="service-query-input"
                      rows={4}
                      value={serviceQuery}
                      disabled={isRunningService || connectionState === 'testing'}
                      onChange={(e) => setServiceQuery(e.target.value)}
                      placeholder={activeService.queryPlaceholder}
                      className="w-full rounded-lg bg-[#0B1120] border border-[#F8FAFC]/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:outline-none focus:ring-1 focus:ring-[#D4AF37] disabled:opacity-60"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isRunningService || connectionState === 'testing' || !serviceQuery.trim()}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1120] bg-[#D4AF37] hover:bg-[#E5C76B] disabled:bg-[#2A3447] disabled:text-[#94A3B8] rounded-md transition-colors"
                  >
                    {isRunningService ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Querying n8n Backend...
                      </>
                    ) : (
                      <>
                        <Server className="w-4 h-4" />
                        Send Read-Only Query
                      </>
                    )}
                  </button>
                </form>
              </div>

              <p className="mt-6 pt-4 border-t border-[#F8FAFC]/8 text-xs text-[#94A3B8] leading-relaxed">
                Individual MCP tool invocation badges are shown only when explicitly reported by
                the backend response payload.
              </p>
            </div>

            {/* Live Returned Response Column */}
            <div className="lg:col-span-7 p-6 sm:p-8 bg-[#0B1120]/55 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#F8FAFC]/8">
                <h3 className="text-sm font-semibold text-[#F8FAFC]">Returned Backend Response</h3>
                {serviceResult && (
                  <div className="flex items-center gap-2 text-xs text-[#94A3B8] tabular-nums">
                    <span>{serviceResult.serviceName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{serviceResult.timestamp}</span>
                    {serviceResult.result.durationMs !== undefined && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {(serviceResult.result.durationMs / 1000).toFixed(1)}s
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="flex-1 pt-5 min-h-[240px]">
                {!serviceResult && !isRunningService && (
                  <div className="h-full flex flex-col items-center justify-center text-center py-10">
                    <Server className="w-8 h-8 text-[#D4AF37]/45 mb-3" strokeWidth={1.5} />
                    <p className="text-sm font-medium text-[#CBD5E1]">No service query executed yet</p>
                    <p className="mt-1 text-xs text-[#94A3B8] max-w-sm">
                      Select any read-only service card and click Send Read-Only Query to inspect
                      the real response from n8n.
                    </p>
                  </div>
                )}

                {isRunningService && (
                  <div className="h-full flex flex-col items-center justify-center text-center py-10 gap-3">
                    <Loader2 className="w-7 h-7 text-[#D4AF37] animate-spin" />
                    <p className="text-sm text-[#CBD5E1]">
                      Waiting for n8n AI Agent and MCP Server response...
                    </p>
                  </div>
                )}

                {!isRunningService && serviceResult && serviceResult.result.ok && (
                  <div className="space-y-4">
                    <div className="text-xs text-[#94A3B8]">
                      <span className="text-[#CBD5E1] font-medium">Query sent:</span>{' '}
                      {serviceResult.query}
                    </div>
                    <div className="p-4 sm:p-5 rounded-lg bg-[#111827] border border-[#F8FAFC]/10 text-[#E2E8F0]">
                      <SafeMarkdown content={serviceResult.result.text} />
                    </div>
                    {serviceResult.result.reportedTools &&
                    serviceResult.result.reportedTools.length > 0 ? (
                      <p className="text-xs text-[#D4AF37]">
                        Verified tools reported by backend:{' '}
                        {serviceResult.result.reportedTools.join(', ')}
                      </p>
                    ) : (
                      <p className="text-xs text-[#94A3B8]">
                        Response delivered via the n8n AI Agent webhook. Individual tool execution
                        traces were not included in the returned JSON payload.
                      </p>
                    )}
                  </div>
                )}

                {!isRunningService && serviceResult && !serviceResult.result.ok && (
                  <div className="p-5 rounded-lg bg-[#1F1215] border border-[#EF4444]/35 text-[#FECACA]">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-5 h-5 text-[#F87171] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-[#FEE2E2]">
                          Unable to complete service request
                        </p>
                        <p className="mt-1 text-sm leading-relaxed">
                          {serviceResult.result.errorMessage}
                        </p>
                        {serviceResult.result.troubleshooting && (
                          <ul className="mt-3 pl-4 list-disc space-y-1 text-xs text-[#FCA5A5]">
                            {serviceResult.result.troubleshooting.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* System Architecture Diagram */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
          <ArchitectureDiagram />
        </section>
      </main>

      <Footer />
    </div>
  );
}
