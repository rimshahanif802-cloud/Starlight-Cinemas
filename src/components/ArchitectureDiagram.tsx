import { ArrowDown, ArrowRight, Database, FileSpreadsheet, Calendar, Mail, Calculator, BookOpen, Globe, Search, Cpu, HardDrive, MessageSquare, Server } from 'lucide-react';

const CONNECTED_TOOLS = [
  { label: 'Google Sheets', sub: 'Read Movies', icon: FileSpreadsheet },
  { label: 'Google Sheets', sub: 'Save Booking', icon: FileSpreadsheet },
  { label: 'Google Calendar', sub: 'Create Event', icon: Calendar },
  { label: 'Gmail', sub: 'Confirmation', icon: Mail },
  { label: 'Calculator', sub: 'Bill Totals', icon: Calculator },
  { label: 'Wikipedia', sub: 'Film Facts', icon: BookOpen },
  { label: 'Web Search', sub: 'Reviews', icon: Search },
  { label: 'RAG Knowledge Base', sub: 'Cinema Docs', icon: Globe },
];

export function ArchitectureDiagram() {
  return (
    <div className="bg-[#111827] border border-[#F8FAFC]/10 rounded-xl p-6 sm:p-8">
      <div className="mb-8">
        <h3 className="font-display text-2xl font-semibold text-[#F8FAFC]">
          System Architecture
        </h3>
        <p className="mt-1.5 text-sm text-[#94A3B8] max-w-2xl leading-relaxed">
          Requests flow from the Starlight Cinema frontend to the n8n AI Agent client workflow,
          which orchestrates the MCP Server and its connected tools and vector knowledge base.
        </p>
      </div>

      {/* Primary Horizontal Pipeline */}
      <div className="flex flex-col lg:flex-row lg:items-stretch gap-3 lg:gap-2">
        {/* Frontend */}
        <div className="flex-1 min-w-0 bg-[#0B1120] border border-[#F8FAFC]/12 rounded-lg p-4 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-[#D4AF37] mb-1.5">
            <MessageSquare className="w-4 h-4 shrink-0" />
            <span className="text-xs font-medium tracking-wide">Client Layer</span>
          </div>
          <p className="text-sm font-semibold text-[#F8FAFC]">Starlight Frontend</p>
          <p className="text-xs text-[#94A3B8] mt-1">React · Session Continuity</p>
        </div>

        <FlowConnector />

        {/* n8n Chat Trigger */}
        <div className="flex-1 min-w-0 bg-[#0B1120] border border-[#F8FAFC]/12 rounded-lg p-4 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-[#D4AF37] mb-1.5">
            <ArrowRight className="w-4 h-4 shrink-0" />
            <span className="text-xs font-medium tracking-wide">Webhook Entry</span>
          </div>
          <p className="text-sm font-semibold text-[#F8FAFC]">n8n Chat Trigger</p>
          <p className="text-xs text-[#94A3B8] mt-1">HTTP POST · JSON Payload</p>
        </div>

        <FlowConnector />

        {/* AI Agent */}
        <div className="flex-[1.15] min-w-0 bg-[#161F33] border border-[#D4AF37]/45 rounded-lg p-4 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-[#D4AF37] mb-1.5">
            <Cpu className="w-4 h-4 shrink-0" />
            <span className="text-xs font-medium tracking-wide">Orchestrator</span>
          </div>
          <p className="text-sm font-semibold text-[#F8FAFC]">AI Agent</p>
          <p className="text-xs text-[#94A3B8] mt-1">Multilingual · Tool Routing</p>
        </div>

        <FlowConnector />

        {/* MCP Client */}
        <div className="flex-1 min-w-0 bg-[#0B1120] border border-[#F8FAFC]/12 rounded-lg p-4 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-[#D4AF37] mb-1.5">
            <Server className="w-4 h-4 shrink-0" />
            <span className="text-xs font-medium tracking-wide">Bridge</span>
          </div>
          <p className="text-sm font-semibold text-[#F8FAFC]">MCP Client</p>
          <p className="text-xs text-[#94A3B8] mt-1">Model Context Protocol</p>
        </div>

        <FlowConnector />

        {/* MCP Server */}
        <div className="flex-[1.15] min-w-0 bg-[#161F33] border border-[#D4AF37]/45 rounded-lg p-4 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-[#D4AF37] mb-1.5">
            <Server className="w-4 h-4 shrink-0" />
            <span className="text-xs font-medium tracking-wide">Tool Server</span>
          </div>
          <p className="text-sm font-semibold text-[#F8FAFC]">MCP Server</p>
          <p className="text-xs text-[#94A3B8] mt-1">Trigger · 8 Service Tools</p>
        </div>
      </div>

      {/* Secondary Connected Nodes: AI Agent Dependencies & RAG Vector Store */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4 pt-6 border-t border-[#F8FAFC]/8">
        <div>
          <p className="text-xs font-medium text-[#94A3B8] mb-3">
            Connected to AI Agent (Client Workflow)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-[#0B1120] border border-[#F8FAFC]/10 rounded-lg p-3.5">
              <p className="text-sm font-medium text-[#F8FAFC]">OpenAI Chat Model</p>
              <p className="text-xs text-[#94A3B8] mt-0.5">Language understanding & response synthesis</p>
            </div>
            <div className="bg-[#0B1120] border border-[#F8FAFC]/10 rounded-lg p-3.5">
              <p className="text-sm font-medium text-[#F8FAFC]">Simple Memory</p>
              <p className="text-xs text-[#94A3B8] mt-0.5">Keyed by persistent sessionId across turns</p>
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-[#94A3B8] mb-3">
            RAG Pipeline Connected to MCP Server
          </p>
          <div className="bg-[#0B1120] border border-[#F8FAFC]/10 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2 text-[#D4AF37] shrink-0">
              <Database className="w-4 h-4" />
              <span className="text-sm font-medium text-[#F8FAFC]">Simple Vector Store</span>
            </div>
            <span className="hidden sm:inline text-[#F8FAFC]/20" aria-hidden="true">·</span>
            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <span>OpenAI Embeddings</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <HardDrive className="w-3.5 h-3.5 text-[#D4AF37]/80" />
                Google Drive Loader
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Connected MCP Server Services Grid */}
      <div className="mt-6 pt-6 border-t border-[#F8FAFC]/8">
        <p className="text-xs font-medium text-[#94A3B8] mb-3">
          Connected Services Exposed by MCP Server
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {CONNECTED_TOOLS.map((tool, idx) => {
            const Icon = tool.icon;
            return (
              <div
                key={`${tool.label}-${idx}`}
                className="bg-[#0B1120] border border-[#F8FAFC]/10 rounded-lg px-3.5 py-3 flex items-center gap-3"
              >
                <Icon className="w-4 h-4 text-[#D4AF37] shrink-0" strokeWidth={1.6} />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#F8FAFC] truncate">{tool.label}</p>
                  <p className="text-[11px] text-[#94A3B8] truncate">{tool.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function FlowConnector() {
  return (
    <div className="flex items-center justify-center text-[#D4AF37]/80 shrink-0 py-0.5 lg:py-0">
      <ArrowDown className="w-4 h-4 lg:hidden" aria-hidden="true" />
      <ArrowRight className="w-4 h-4 hidden lg:block" aria-hidden="true" />
    </div>
  );
}
