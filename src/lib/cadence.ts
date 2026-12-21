import data from "../../content/cadence.json";
import { dashboard } from "./dashboard";

export type FindKind = "confirmed" | "informative" | "duplicate";

interface CadenceEvent {
  date: string; // YYYY-MM-DD, the day the find was submitted
  kind: FindKind;
  count?: number;
}

export interface Tally {
  confirmed: number;
  informative: number;
  duplicate: number;
  total: number;
}

export interface WeekBucket extends Tally {
  start: string; // Monday, YYYY-MM-DD
  end: string; // Sunday
}

export interface DayCell extends Tally {
  date: string;
  future: boolean;
}

const DAY = 86_400_000;
const MAX_WEEKS = 26;

const toMs = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const mondayOf = (ms: number) => ms - ((new Date(ms).getUTCDay() + 6) % 7) * DAY;
const empty = (): Tally => ({ confirmed: 0, informative: 0, duplicate: 0, total: 0 });

function add(t: Tally, kind: FindKind, n: number) {
  t[kind] += n;
  t.total += n;
}

// Everything here is derived from content/cadence.json plus the dashboard's own totals, so the
// "not yet dated" number is always whatever the scoreboard counts minus what has a date.
export function buildCadence() {
  const events = data.events as CadenceEvent[];
  const asOfMs = toMs(dashboard.updated);

  const byDay = new Map<string, Tally>();
  const dated = empty();
  for (const e of events) {
    const n = e.count ?? 1;
    const t = byDay.get(e.date) ?? empty();
    add(t, e.kind, n);
    byDay.set(e.date, t);
    add(dated, e.kind, n);
  }

  const first = events.length ? Math.min(...events.map((e) => toMs(e.date))) : asOfMs;
  const lastWeekStart = mondayOf(asOfMs);
  const firstWeekStart = Math.max(mondayOf(first), lastWeekStart - (MAX_WEEKS - 1) * 7 * DAY);

  const weeks: WeekBucket[] = [];
  const days: DayCell[][] = []; // one column of 7 per week
  for (let w = firstWeekStart; w <= lastWeekStart; w += 7 * DAY) {
    const bucket: WeekBucket = { ...empty(), start: toIso(w), end: toIso(w + 6 * DAY) };
    const col: DayCell[] = [];
    for (let i = 0; i < 7; i++) {
      const iso = toIso(w + i * DAY);
      const t = byDay.get(iso) ?? empty();
      col.push({ ...t, date: iso, future: w + i * DAY > asOfMs });
      bucket.confirmed += t.confirmed;
      bucket.informative += t.informative;
      bucket.duplicate += t.duplicate;
      bucket.total += t.total;
    }
    weeks.push(bucket);
    days.push(col);
  }

  const o = dashboard.overall;
  const undated = {
    confirmed: Math.max(0, o.confirmed - dated.confirmed),
    informative: Math.max(0, o.informative - dated.informative),
    duplicate: Math.max(0, o.duplicates - dated.duplicate),
  };
  const undatedTotal = undated.confirmed + undated.informative + undated.duplicate;

  const activeDays = [...byDay.values()].filter((t) => t.total > 0).length;
  const activeWeeks = weeks.filter((w) => w.total > 0).length;
  const bestWeek = weeks.reduce<WeekBucket | null>((b, w) => (!b || w.total > b.total ? w : b), null);
  const bestDay = [...byDay.entries()].reduce<{ date: string; total: number } | null>(
    (b, [date, t]) => (!b || t.total > b.total ? { date, total: t.total } : b),
    null,
  );
  const lastFind = events.length ? toIso(Math.max(...events.map((e) => toMs(e.date)))) : null;

  return {
    asOf: dashboard.updated,
    weeks,
    days,
    dated,
    undated,
    undatedTotal,
    maxWeek: Math.max(1, ...weeks.map((w) => w.total)),
    stats: {
      activeDays,
      activeWeeks,
      weekCount: weeks.length,
      bestWeek,
      bestDay,
      perActiveWeek: activeWeeks ? dated.total / activeWeeks : 0,
      lastFind,
    },
  };
}

export function fmtDay(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
