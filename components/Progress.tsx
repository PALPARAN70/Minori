"use client";

import { summarize } from "@/lib/progress";
import type { Script } from "@/lib/types";
import { useAuth } from "./AppProvider";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function ScriptProgress({ script, keys }: { script: Script; keys: string[] }) {
  const { attempts } = useAuth();
  if (!attempts) return null;
  const s = summarize(attempts, script, keys);
  const pct = Math.round((s.practiced / keys.length) * 100);
  const parts = [
    s.practiced ? `Average best ${s.avgBest}%` : "",
    plural(s.attempts, "attempt", "attempts"),
    s.own ? `${plural(s.own, "own text", "own texts")} practiced` : "",
  ].filter(Boolean);
  return (
    <div className="prog">
      <span className="plabel">{s.practiced} of {keys.length} stories practiced</span>
      <span className="bar" role="progressbar" aria-label={`${script} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <i style={{ width: `${pct}%` }} />
      </span>
      <span className="stats">{s.attempts ? parts.join(", ") : "Not started yet"}</span>
    </div>
  );
}

export function StoryStatus({ textKey }: { textKey: string }) {
  const { attempts } = useAuth();
  if (!attempts) return <span className="meta">&nbsp;</span>;
  const mine = attempts.filter((a) => a.textKey === textKey);
  if (!mine.length) return <span className="meta">Not attempted yet</span>;
  return <span className="meta">Best {Math.max(...mine.map((a) => a.pct))}%, {plural(mine.length, "attempt", "attempts")}</span>;
}
