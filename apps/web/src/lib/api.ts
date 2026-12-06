const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init.headers },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message ?? `Permintaan gagal (${response.status})`);
  return payload as T;
}

export type EventItem = { id: string; slug: string; title: string; desc: string; tag: string; image?: string | null; startsAt?: string | null; location?: string | null; registrationEnabled?: boolean; quota?: number | null; proposalUrl?: string | null };
export type NewsItem = { id: string; title: string; excerpt: string; publishedAt: string };
export type CabinetItem = { year: string; groupPhoto: string; bph: { id?: string; name: string; role: string; photo?: string | null }[]; divisions: { id?: string; name: string; photo: string }[] };

export function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(date);
}
