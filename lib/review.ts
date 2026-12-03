import type { Attempt } from "./progress";
import type { Script } from "./types";

export interface Missed { k: string; r: string; title: string; script: Script; wrong: number; total: number; pct: number }

/** Words (or characters, in By Character mode) you got wrong most often, from the answers saved with each attempt. */
export function mostMissed(attempts: Attempt[], script?: Script, limit = 30): Missed[] {
  const map = new Map<string, Missed>();
  for (const a of attempts) {
    if (!a.detail || (script && a.script !== script)) continue;
    for (const u of a.detail) {
      const key = `${a.script}|${u.k}|${u.r}`;
      const m = map.get(key) ?? { k: u.k, r: u.r, title: a.title, script: a.script, wrong: 0, total: 0, pct: 0 };
      m.total++;
      if (!u.ok) m.wrong++;
      map.set(key, m);
    }
  }
  return [...map.values()]
    .filter((m) => m.wrong > 0)
    .map((m) => ({ ...m, pct: Math.round((m.wrong * 100) / m.total) }))
    .sort((x, y) => y.wrong - x.wrong || y.pct - x.pct || x.k.localeCompare(y.k))
    .slice(0, limit);
}

/** The most recent attempts, oldest first, for the score chart. */
export const trend = (attempts: Attempt[], script?: Script, n = 30): Attempt[] =>
  attempts.filter((a) => !script || a.script === script).sort((a, b) => a.at - b.at).slice(-n);
