import type {
  CreateRequestBody,
  CreateRequestResult,
  DashboardRequest,
  DashboardStats,
  Need,
  RequestProgress,
  Service,
  Status,
} from './types'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, init: RequestInit = {}, pin?: string): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (pin) headers['x-pin'] = pin
  const res = await fetch(path, { ...init, headers: { ...headers, ...(init.headers as Record<string, string> | undefined) } })
  if (!res.ok) {
    let message = res.statusText
    try {
      const body = (await res.json()) as { error?: string }
      if (body.error) message = body.error
    } catch {
      // ignore: the body was not JSON
    }
    throw new ApiError(res.status, message)
  }
  return (await res.json()) as T
}

export function getServices(types: Need[]): Promise<Service[]> {
  const q = types.length ? `?type=${types.join(',')}` : ''
  return request<Service[]>(`/api/services${q}`)
}

export function createRequest(body: CreateRequestBody): Promise<CreateRequestResult> {
  return request<CreateRequestResult>('/api/requests', { method: 'POST', body: JSON.stringify(body) })
}

export function getProgress(code: string): Promise<RequestProgress> {
  return request<RequestProgress>(`/api/requests/${encodeURIComponent(code.trim())}`)
}

export function getDashboardRequests(pin: string, need: string): Promise<DashboardRequest[]> {
  const q = need ? `?need=${encodeURIComponent(need)}` : ''
  return request<DashboardRequest[]>(`/api/dashboard/requests${q}`, {}, pin)
}

export function getDashboardStats(pin: string): Promise<DashboardStats> {
  return request<DashboardStats>('/api/dashboard/stats', {}, pin)
}

export function updateStatus(pin: string, code: string, status: Status): Promise<{ code: string; status: Status }> {
  return request(`/api/dashboard/requests/${encodeURIComponent(code)}`, { method: 'PATCH', body: JSON.stringify({ status }) }, pin)
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

// Private chat: the whole conversation is sent each time and nothing is kept by the server.
export function sendChat(
  lang: string,
  messages: ChatMessage[],
  signal: AbortSignal
): Promise<{ reply: string; danger: boolean; contacts?: { kind: string; number: string }[]; ai: boolean }> {
  return request('/api/chat', { method: 'POST', body: JSON.stringify({ lang, messages: messages.slice(-24) }), signal })
}

export function chatStatus(): Promise<boolean> {
  return request<{ ai: boolean }>('/api/chat/status')
    .then((r) => r.ai)
    .catch(() => false)
}
