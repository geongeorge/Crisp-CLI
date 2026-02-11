import { requireConfig } from "./config.ts";

const BASE = "https://api.crisp.chat/v1";

function authHeaders() {
  const cfg = requireConfig();
  const token = Buffer.from(`${cfg.identifier}:${cfg.key}`).toString("base64");
  return {
    Authorization: `Basic ${token}`,
    "X-Crisp-Tier": "plugin",
    "Content-Type": "application/json",
  };
}

function websiteId() {
  return requireConfig().website_id;
}

async function request<T = any>(method: string, path: string, body?: unknown): Promise<T> {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    method,
    headers: authHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    let detail = text;
    try {
      const j = JSON.parse(text);
      detail = j.reason || j.message || text;
    } catch {}
    throw new Error(`API ${res.status}: ${detail}`);
  }

  const json = (await res.json()) as { data: T };
  return json.data;
}

// ── Conversations ──

export interface Conversation {
  session_id: string;
  website_id: string;
  state: "pending" | "unresolved" | "resolved";
  is_verified: boolean;
  is_blocked: boolean;
  availability: string;
  active: { now: boolean; last: string };
  unread: { operator: number; visitor: number };
  assigned?: { user_id: string };
  meta: {
    nickname?: string;
    email?: string;
    phone?: string;
    subject?: string;
    segments?: string[];
    data?: Record<string, unknown>;
    device?: {
      geolocation?: { country?: string; city?: string };
    };
  };
  created_at: string;
  updated_at: string;
  waiting_since?: string;
  last_message?: string;
}

export interface ListConversationsOpts {
  page?: number;
  search_query?: string;
  search_type?: "text" | "segment" | "filter";
  filter_unread?: boolean;
  filter_resolved?: boolean;
  filter_not_resolved?: boolean;
  filter_assigned?: string;
  filter_unassigned?: boolean;
  order_date_created?: boolean;
  order_date_updated?: boolean;
}

export async function listConversations(opts: ListConversationsOpts = {}): Promise<Conversation[]> {
  const page = opts.page ?? 1;
  const params = new URLSearchParams();

  if (opts.search_query) params.set("search_query", opts.search_query);
  if (opts.search_type) params.set("search_type", opts.search_type);
  if (opts.filter_unread) params.set("filter_unread", "1");
  if (opts.filter_resolved) params.set("filter_resolved", "1");
  if (opts.filter_not_resolved) params.set("filter_not_resolved", "1");
  if (opts.filter_assigned) params.set("filter_assigned", opts.filter_assigned);
  if (opts.filter_unassigned) params.set("filter_unassigned", "1");
  if (opts.order_date_created) params.set("order_date_created", "1");
  if (opts.order_date_updated) params.set("order_date_updated", "1");

  const qs = params.toString();
  const path = `/website/${websiteId()}/conversations/${page}${qs ? `?${qs}` : ""}`;
  return request<Conversation[]>("GET", path);
}

export async function getConversation(sessionId: string): Promise<Conversation> {
  return request<Conversation>("GET", `/website/${websiteId()}/conversation/${sessionId}`);
}

export async function createConversation(): Promise<{ session_id: string }> {
  return request<{ session_id: string }>("POST", `/website/${websiteId()}/conversation`);
}

export async function deleteConversation(sessionId: string): Promise<void> {
  await request("DELETE", `/website/${websiteId()}/conversation/${sessionId}`);
}

// ── Messages ──

export interface Message {
  session_id: string;
  website_id: string;
  type: "text" | "note" | "file" | "animation" | "audio" | "event" | "picker" | "field" | "carousel";
  from: "user" | "operator";
  origin: string;
  content: string | Record<string, unknown>;
  fingerprint: number;
  timestamp: number;
  user?: { nickname?: string; avatar?: string; user_id?: string };
  read?: string;
  delivered?: string;
  edited?: boolean;
  automated?: boolean;
  preview?: unknown[];
}

export async function getMessages(sessionId: string, timestampBefore?: number): Promise<Message[]> {
  const params = timestampBefore ? `?timestamp_before=${timestampBefore}` : "";
  return request<Message[]>("GET", `/website/${websiteId()}/conversation/${sessionId}/messages${params}`);
}

export async function sendMessage(
  sessionId: string,
  content: string,
  type: "text" | "note" = "text",
  from: "operator" | "user" = "operator"
): Promise<{ fingerprint: number }> {
  return request<{ fingerprint: number }>("POST", `/website/${websiteId()}/conversation/${sessionId}/message`, {
    type,
    from,
    origin: "chat",
    content,
  });
}

export async function deleteMessage(sessionId: string, fingerprint: number): Promise<void> {
  await request("DELETE", `/website/${websiteId()}/conversation/${sessionId}/message/${fingerprint}`);
}

// ── State ──

export async function getState(sessionId: string): Promise<{ state: string }> {
  return request<{ state: string }>("GET", `/website/${websiteId()}/conversation/${sessionId}/state`);
}

export async function setState(sessionId: string, state: "pending" | "unresolved" | "resolved"): Promise<void> {
  await request("PATCH", `/website/${websiteId()}/conversation/${sessionId}/state`, { state });
}

// ── Meta ──

export interface ConversationMeta {
  nickname?: string;
  email?: string;
  phone?: string;
  address?: string;
  subject?: string;
  avatar?: string;
  ip?: string;
  segments?: string[];
  data?: Record<string, unknown>;
  device?: Record<string, unknown>;
}

export async function getMeta(sessionId: string): Promise<ConversationMeta> {
  return request<ConversationMeta>("GET", `/website/${websiteId()}/conversation/${sessionId}/meta`);
}

export async function updateMeta(sessionId: string, meta: Partial<ConversationMeta>): Promise<void> {
  await request("PATCH", `/website/${websiteId()}/conversation/${sessionId}/meta`, meta);
}

// ── Routing ──

export async function getRouting(sessionId: string): Promise<{ assigned?: { user_id: string } }> {
  return request("GET", `/website/${websiteId()}/conversation/${sessionId}/routing`);
}

export async function assignConversation(sessionId: string, userId: string): Promise<void> {
  await request("PATCH", `/website/${websiteId()}/conversation/${sessionId}/routing`, {
    assigned: { user_id: userId },
  });
}

// ── Read/Delivered ──

export async function markRead(sessionId: string, from: "user" | "operator" = "operator"): Promise<void> {
  await request("PATCH", `/website/${websiteId()}/conversation/${sessionId}/read`, {
    from,
    origin: "chat",
  });
}

// ── People ──

export interface PeopleProfile {
  people_id: string;
  email?: string;
  person?: { nickname?: string };
  avatar?: string;
  active?: { last: string };
  created_at?: string;
}

export async function listPeople(page = 1): Promise<PeopleProfile[]> {
  return request<PeopleProfile[]>("GET", `/website/${websiteId()}/people/profiles/${page}`);
}

export async function getPerson(peopleId: string): Promise<PeopleProfile> {
  return request<PeopleProfile>("GET", `/website/${websiteId()}/people/profile/${peopleId}`);
}

// ── Operators ──

export interface Operator {
  user_id: string;
  type: string;
  role: string;
  availability: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  avatar?: string;
  timestamp: number;
}

export async function listOperators(): Promise<Operator[]> {
  return request<Operator[]>("GET", `/website/${websiteId()}/operators/list`);
}

// ── Website ──

export async function getWebsite(): Promise<Record<string, unknown>> {
  return request("GET", `/website/${websiteId()}`);
}
