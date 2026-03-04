/**
 * API client — all calls go through here with X-Brief-Token header.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8002";
const BRIEF_TOKEN = process.env.NEXT_PUBLIC_BRIEF_TOKEN || process.env.BRIEF_TOKEN || "";

// Detect if we're running in the browser (client component) or on the server
const IS_BROWSER = typeof window !== "undefined";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  // Client components proxy through Next.js to avoid CORS/token issues
  // Server components call the backend directly with the server-side token
  const url = IS_BROWSER
    ? path.replace("/api/", "/api/proxy/")  // e.g. /api/actions → /api/proxy/actions
    : `${API_BASE}${path}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options?.headers as Record<string, string> || {}),
  };

  // Only add token for server-side direct calls
  if (!IS_BROWSER) {
    headers["X-Brief-Token"] = BRIEF_TOKEN;
  }

  const res = await fetch(url, {
    ...options,
    headers,
    // Revalidate every 60 seconds for server components
    ...(IS_BROWSER ? {} : { next: { revalidate: 60 } }),
    signal: AbortSignal.timeout(20000), // 20s timeout
  });

  if (!res.ok) {
    throw new Error(`API error ${res.status} on ${path}`);
  }

  return res.json() as Promise<T>;
}

export async function getBriefing() {
  return apiFetch<BriefingData>("/api/briefing");
}

export async function getEmails(account?: string) {
  const qs = account ? `?account=${account}` : "";
  return apiFetch<EmailsData>(`/api/emails${qs}`);
}

export async function getEmailBody(account: string, id: string) {
  return apiFetch<{ account: string; id: string; body: string }>(
    `/api/emails/${account}/${id}`
  );
}

export async function getActions(status = "open", overdue = false) {
  const qs = new URLSearchParams({ status });
  if (overdue) qs.set("overdue", "true");
  return apiFetch<ActionsData>(`/api/actions?${qs}`);
}

export async function getProjects() {
  return apiFetch<ProjectsData>("/api/projects");
}

export async function getProject(slug: string) {
  return apiFetch<ProjectDetail>(`/api/projects/${slug}`);
}

export async function getFlightBrain() {
  return apiFetch<FlightBrainData>("/api/flightbrain");
}

export async function getProperties() {
  return apiFetch<PropertiesData>("/api/properties");
}

export async function getSystem() {
  return apiFetch<SystemData>("/api/system");
}

// ── Types ──────────────────────────────────────────────────────────────────

export interface BriefingData {
  date: string;
  location: string;
  weather: { temp: string; condition: string };
  urgent_actions: ActionItem[];
  email_highlights: EmailEnvelope[];
  one_thing: string | null;
  flightbrain_health: { all_ok: boolean; error_count: number; jobs_found?: number };
  generated_at: string;
}

export interface ActionItem {
  id: number;
  person: string;
  property_or_topic: string;
  action: string;
  due_date: string | null;
  source: string;
  source_detail?: string;
  status: string;
  created_at?: string;
  updated_at?: string;
  urgency?: "overdue" | "due_today" | "upcoming" | "no_date";
}

export interface ActionsData {
  items: ActionItem[];
  total: number;
  overdue_count: number;
  due_today_count: number;
  as_of: string;
}

export interface EmailEnvelope {
  id: string;
  subject: string;
  from_name?: string;
  from?: string;
  from_addr?: string;
  date: string;
  account: string;
  flags?: string[];
}

export interface EmailsData {
  accounts: Record<string, EmailEnvelope[]>;
}

export interface ProjectMeta {
  name: string;
  slug: string;
  status: string;
  phase: string;
  priority: string;
  last_updated: string;
  summary: string;
  has_project_md: boolean;
}

export interface ProjectsData {
  projects: ProjectMeta[];
  total: number;
}

export interface ProjectDetail {
  slug: string;
  markdown: string;
  meta: ProjectMeta | null;
}

export interface CronJob {
  id: string;
  name: string;
  schedule: string;
  next_run: string;
  last_run: string;
  status: string;
  target: string;
  agent: string;
}

export interface FlightBrainData {
  jobs: CronJob[];
  health: { all_ok: boolean; error_count: number; total_jobs: number };
  latest_report: { path: string | null; content: string; filename: string | null };
}

export interface Property {
  name: string;
  location: string;
  slug: string;
  open_action_count: number;
  open_actions: ActionItem[];
}

export interface PropertiesData {
  properties: Property[];
}

export interface RailwayService {
  name: string;
  url: string;
  status_code: number;
  healthy: boolean;
}

export interface SystemData {
  cron_jobs: CronJob[];
  summary: { total: number; ok: number; error: number; idle: number };
  gateway: { healthy: boolean; output: string; return_code: number };
  railway_services?: RailwayService[];
}
