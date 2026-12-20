/**
 * Centralized n8n Chat Trigger webhook client for Starlight Cinema.
 * Connects directly to the existing production n8n workflow — no mock data or local AI.
 */

export const DEFAULT_N8N_WEBHOOK_URL =
  'https://rimshaaaa.app.n8n.cloud/webhook/c40a57f6-58ff-4175-9e3c-654c3551410a/chat';

const STORAGE_KEYS = {
  chatSessionId: 'starlight_cinema_chat_session_id',
  serviceSessionId: 'starlight_cinema_service_session_id',
  webhookUrl: 'starlight_cinema_webhook_url',
  chatHistory: 'starlight_cinema_chat_history',
} as const;

export interface N8nChatRequest {
  action: 'sendMessage';
  sessionId: string;
  chatInput: string;
}

export interface N8nChatResult {
  ok: boolean;
  text: string;
  raw?: unknown;
  durationMs: number;
  statusCode?: number;
  errorType?: 'network_or_cors' | 'timeout' | 'http_error' | 'empty_response';
  errorMessage?: string;
  troubleshooting?: string[];
  reportedTools?: string[];
}

function safeCryptoUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getWebhookUrl(): string {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEYS.webhookUrl)?.trim();
    if (stored && /^https?:\/\//i.test(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return (import.meta.env.VITE_N8N_WEBHOOK_URL as string | undefined)?.trim() || DEFAULT_N8N_WEBHOOK_URL;
}

export function setWebhookUrl(url: string): void {
  try {
    const trimmed = url.trim();
    if (!trimmed || trimmed === DEFAULT_N8N_WEBHOOK_URL) {
      sessionStorage.removeItem(STORAGE_KEYS.webhookUrl);
    } else if (/^https?:\/\//i.test(trimmed)) {
      sessionStorage.setItem(STORAGE_KEYS.webhookUrl, trimmed);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function getChatSessionId(): string {
  try {
    const existing = sessionStorage.getItem(STORAGE_KEYS.chatSessionId);
    if (existing && existing.length > 0) return existing;
    const fresh = safeCryptoUUID();
    sessionStorage.setItem(STORAGE_KEYS.chatSessionId, fresh);
    return fresh;
  } catch {
    return safeCryptoUUID();
  }
}

export function resetChatSessionId(): string {
  const fresh = safeCryptoUUID();
  try {
    sessionStorage.setItem(STORAGE_KEYS.chatSessionId, fresh);
  } catch {
    // Ignore storage access errors
  }
  return fresh;
}

export function getServiceSessionId(): string {
  try {
    const existing = sessionStorage.getItem(STORAGE_KEYS.serviceSessionId);
    if (existing && existing.length > 0) return existing;
    const fresh = `svc-${safeCryptoUUID()}`;
    sessionStorage.setItem(STORAGE_KEYS.serviceSessionId, fresh);
    return fresh;
  } catch {
    return `svc-${safeCryptoUUID()}`;
  }
}

export function resetServiceSessionId(): string {
  const fresh = `svc-${safeCryptoUUID()}`;
  try {
    sessionStorage.setItem(STORAGE_KEYS.serviceSessionId, fresh);
  } catch {
    // Ignore storage access errors
  }
  return fresh;
}

export function loadStoredChatHistory<T>(): T[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.chatHistory);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredChatHistory<T>(messages: T[]): void {
  try {
    sessionStorage.setItem(STORAGE_KEYS.chatHistory, JSON.stringify(messages));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredChatHistory(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEYS.chatHistory);
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Extracts text content from n8n Chat Trigger responses across common shapes:
 * - { output: "..." }
 * - { text: "..." }
 * - { message: "..." }
 * - [{ output: "..." }] or nested arrays of objects/strings
 * - plain text string
 */
function extractTextFromPayload(payload: unknown): string {
  if (typeof payload === 'string') {
    return payload.trim();
  }

  if (Array.isArray(payload)) {
    const parts = payload
      .map((item) => extractTextFromPayload(item))
      .filter((part) => part.length > 0);
    return parts.join('\n\n').trim();
  }

  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    const candidateKeys = ['output', 'text', 'message', 'response', 'reply', 'answer', 'content'];
    for (const key of candidateKeys) {
      if (key in record && record[key] !== undefined && record[key] !== null) {
        const extracted = extractTextFromPayload(record[key]);
        if (extracted) return extracted;
      }
    }
    if (record.data && typeof record.data === 'object') {
      const nested = extractTextFromPayload(record.data);
      if (nested) return nested;
    }
  }

  return '';
}

/**
 * Extracts verified tool execution names ONLY if the backend explicitly includes them
 * in the response JSON. Never invents or guesses tool execution metadata.
 */
function extractVerifiedTools(payload: unknown): string[] | undefined {
  if (!payload || typeof payload !== 'object') return undefined;
  const obj = Array.isArray(payload) ? payload[0] : payload;
  if (!obj || typeof obj !== 'object') return undefined;
  const record = obj as Record<string, unknown>;

  const possibleFields = [record.intermediateSteps, record.toolCalls, record.toolsUsed, record.usedTools];
  for (const field of possibleFields) {
    if (Array.isArray(field) && field.length > 0) {
      const names = field
        .map((entry) => {
          if (typeof entry === 'string') return entry;
          if (entry && typeof entry === 'object') {
            const e = entry as Record<string, unknown>;
            if (e.action && typeof e.action === 'object') {
              const tool = (e.action as Record<string, unknown>).tool;
              if (typeof tool === 'string') return tool;
            }
            if (typeof e.name === 'string') return e.name;
            if (typeof e.tool === 'string') return e.tool;
          }
          return '';
        })
        .filter((name) => name.length > 0);
      if (names.length > 0) return Array.from(new Set(names));
    }
  }

  return undefined;
}

/**
 * Sends a real HTTP POST message to the configured n8n Chat Trigger production webhook.
 * Never retries automatically to prevent duplicate bookings or write operations.
 */
export async function sendN8nMessage(params: {
  sessionId: string;
  chatInput: string;
  webhookUrl?: string;
  timeoutMs?: number;
}): Promise<N8nChatResult> {
  const url = (params.webhookUrl || getWebhookUrl()).trim();
  const timeoutMs = params.timeoutMs ?? 60000;
  const startedAt = performance.now();

  const body: N8nChatRequest = {
    action: 'sendMessage',
    sessionId: params.sessionId,
    chatInput: params.chatInput,
  };

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const durationMs = Math.round(performance.now() - startedAt);
    const rawText = await response.text();

    if (!response.ok) {
      let detail = rawText.trim();
      try {
        const parsedErr = JSON.parse(rawText);
        detail = extractTextFromPayload(parsedErr) || detail;
      } catch {
        // Leave as plain text
      }
      return {
        ok: false,
        text: '',
        raw: rawText,
        durationMs,
        statusCode: response.status,
        errorType: 'http_error',
        errorMessage: `The n8n webhook returned HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}.${detail ? ` Details: ${detail.slice(0, 260)}` : ''}`,
        troubleshooting: [
          'Verify the n8n workflow is activated (Published / Active toggle turned on).',
          'Confirm the Chat Trigger node is configured to use the Production webhook URL.',
          'Check n8n execution logs for any credential or node error inside the AI Agent or MCP Client.',
        ],
      };
    }

    if (!rawText.trim()) {
      return {
        ok: false,
        text: '',
        durationMs,
        statusCode: response.status,
        errorType: 'empty_response',
        errorMessage: 'The n8n webhook responded with an empty body.',
        troubleshooting: [
          'Ensure the Chat Trigger node in n8n returns the AI Agent response.',
          'Verify the workflow ends with a valid text output rather than an empty branch.',
        ],
      };
    }

    let parsedPayload: unknown = rawText;
    let extracted = '';
    try {
      parsedPayload = JSON.parse(rawText);
      extracted = extractTextFromPayload(parsedPayload);
    } catch {
      extracted = rawText.trim();
    }

    if (!extracted) {
      return {
        ok: false,
        text: '',
        raw: parsedPayload,
        durationMs,
        statusCode: response.status,
        errorType: 'empty_response',
        errorMessage: 'The n8n webhook responded with JSON, but no text, output, or message field was found.',
        troubleshooting: [
          'Ensure the Chat Trigger response includes an output, text, or message field.',
          'Inspect the workflow execution output in n8n to confirm what was returned.',
        ],
      };
    }

    return {
      ok: true,
      text: extracted,
      raw: parsedPayload,
      durationMs,
      statusCode: response.status,
      reportedTools: extractVerifiedTools(parsedPayload),
    };
  } catch (err) {
    const durationMs = Math.round(performance.now() - startedAt);
    const isAbort = err instanceof DOMException && err.name === 'AbortError';

    if (isAbort) {
      return {
        ok: false,
        text: '',
        durationMs,
        errorType: 'timeout',
        errorMessage: `Request timed out after ${Math.round(timeoutMs / 1000)} seconds while waiting for the n8n AI Agent.`,
        troubleshooting: [
          'The n8n workflow or connected MCP tools may be taking longer than expected to respond.',
          'Check your n8n execution history before resending so duplicate booking actions are avoided.',
        ],
      };
    }

    return {
      ok: false,
      text: '',
      durationMs,
      errorType: 'network_or_cors',
      errorMessage:
        'Unable to reach the n8n webhook. This is typically caused by a network interruption, an inactive workflow, or browser CORS restrictions.',
      troubleshooting: [
        'In your n8n Chat Trigger node, add this app origin (or *) under Allowed Origins (CORS).',
        'Confirm the workflow is Active on n8n Cloud and the webhook URL matches the production endpoint.',
        'Check your internet connection and verify no browser extension is blocking n8n.cloud requests.',
      ],
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
