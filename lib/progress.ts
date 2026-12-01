import type { Mode } from "./romaji";
import type { Script } from "./types";

/** One answer box: the text shown, the right romaji, what was typed, whether it was right, and its word number. */
export interface AttemptUnit { k: string; r: string; a: string; ok: boolean; w: number; p?: string }

/**
 * Attempt log, kept in this browser (localStorage) for now.
 * When login is added, back these functions with a database table keyed by user_id.
 * `textKey` is "<script>:<storyId>" for built-in stories and "<script>:text:<id>" for outsourced texts.
 */
export interface Attempt {
  id: string;
  script: Script;
  textKey: string;
  title: string;
  mode: Mode;
  score: number;
  total: number;
  pct: number;
  at: number;
  /** Every box as answered, so a past attempt can be reviewed. Older attempts may not have it. */
  detail?: AttemptUnit[];
}

const KEY = "minori:attempts:v1";
const OLD_KEY = "mugi:attempts:v1"; // pre-rename data is picked up until the first save
const read = (): Attempt[] => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY) ?? "[]"); } catch { return []; }
};
const write = (all: Attempt[]) => {
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* storage full or blocked */ }
};

export const allAttempts = () => read();
export const attemptsFor = (textKey: string) =>
  read().filter((a) => a.textKey === textKey).sort((a, b) => a.at - b.at);
export const deleteAttemptsFor = (textKey: string) => write(read().filter((a) => a.textKey !== textKey));
export const deleteAttempt = (id: string) => write(read().filter((a) => a.id !== id));

export function recordAttempt(a: Omit<Attempt, "id" | "pct" | "at">): Attempt {
  const entry: Attempt = { ...a, id: crypto.randomUUID().slice(0, 8), pct: Math.round((a.score / a.total) * 100), at: Date.now() };
  write([...read(), entry].slice(-500));
  return entry;
}

/** Per-script progress: built-in stories practiced, average of each story's best score, own texts practiced. */
export function summarize(all: Attempt[], script: Script, keys: string[]) {
  const mine = all.filter((a) => a.script === script);
  const best = new Map<string, number>();
  for (const a of mine) best.set(a.textKey, Math.max(best.get(a.textKey) ?? 0, a.pct));
  const done = keys.filter((k) => best.has(k));
  const own = [...best.keys()].filter((k) => !keys.includes(k)).length;
  const avgBest = done.length ? Math.round(done.reduce((s, k) => s + (best.get(k) ?? 0), 0) / done.length) : 0;
  return { attempts: mine.length, practiced: done.length, avgBest, own };
}
