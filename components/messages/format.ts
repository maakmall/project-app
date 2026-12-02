// Dates are shown in the owner's time zone so server and client render the same text.
const TZ = "Asia/Jakarta";
const LOCALE = "en-GB";

const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d); // YYYY-MM-DD

function daysAgo(d: Date, now = new Date()): number {
  return Math.round((Date.parse(dayKey(now)) - Date.parse(dayKey(d))) / 86_400_000);
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

/** Short stamp for the list: 14:05, Yesterday, Mon, 12 Nov, 12/11/24. */
export function formatListDate(iso: string): string {
  const d = new Date(iso);
  const diff = daysAgo(d);
  if (diff <= 0) return formatTime(iso);
  if (diff === 1) return "Yesterday";
  if (diff < 7) return new Intl.DateTimeFormat(LOCALE, { timeZone: TZ, weekday: "short" }).format(d);
  const sameYear = dayKey(d).slice(0, 4) === dayKey(new Date()).slice(0, 4);
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: TZ,
    day: "numeric",
    month: sameYear ? "short" : "2-digit",
    ...(sameYear ? {} : { year: "2-digit" }),
  }).format(d);
}

/** Day separator in the conversation: Today, Yesterday, Monday, 12 November 2026. */
export function formatDayLabel(iso: string): string {
  const d = new Date(iso);
  const diff = daysAgo(d);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return new Intl.DateTimeFormat(LOCALE, { timeZone: TZ, weekday: "long" }).format(d);
  return new Intl.DateTimeFormat(LOCALE, { timeZone: TZ, day: "numeric", month: "long", year: "numeric" }).format(d);
}

export function formatFullDate(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, { timeZone: TZ, dateStyle: "full", timeStyle: "short" }).format(new Date(iso));
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

const AVATAR_COLORS = [
  "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
];

/** Stable colour per sender email. */
export function avatarColor(seed: string): string {
  let h = 0;
  for (const c of seed.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) | 0;
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

export function messagesHref(params: { id?: string; q?: string; filter?: string }): string {
  const sp = new URLSearchParams();
  if (params.id) sp.set("id", params.id);
  if (params.q) sp.set("q", params.q);
  if (params.filter && params.filter !== "all") sp.set("filter", params.filter);
  const s = sp.toString();
  return `/dashboard/messages${s ? `?${s}` : ""}`;
}
