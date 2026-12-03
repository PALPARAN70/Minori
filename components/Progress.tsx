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
  return (
    <div className="prog">
      <span className="plabel">{s.practiced} of {keys.length} stories practiced</span>
      <span className="bar" role="progressbar" aria-label={`${script} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <i style={{ width: `${pct}%` }} />
      </span>
    </div>
  );
}

export function StoryStatus({ textKey }: { textKey: string }) {
  const { attempts } = useAuth();
  if (!attempts) return <span className="meta">&nbsp;</span>;
  const mine = attempts.filter((a) => a.textKey === textKey);
  return (
    <>
      <span className={`completion-badge${mine.length ? " completed" : ""}`}>
        {plural(mine.length, "completion", "completions")}
      </span>
      {mine.length > 0 && <span className="meta">Best {Math.max(...mine.map(a => a.pct))}%</span>}
    </>
  );
}
