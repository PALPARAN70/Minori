"use client";

import { useState } from "react";
import Link from "next/link";
import type { Level } from "@/lib/types";
import { StoryStatus } from "./Progress";
import { useAuth } from "./AppProvider";

export interface StoryCard { id: string; title: string; level: Level; preview: string; sentences: number; words: number }
const LEVELS: Level[] = ["Beginner", "Elementary", "Intermediate"];

export default function StoryList({ script, stories }: { script: string; stories: StoryCard[] }) {
  const [level, setLevel] = useState<Level | "all">("all");
  const [onlyNew, setOnlyNew] = useState(false);
  const { attempts } = useAuth();
  const practiced = new Set(attempts?.map(a => a.textKey));
  const shown = stories.filter(s => (level === "all" || s.level === level) &&
    (!onlyNew || !practiced.has(`${script}:${s.id}`)));
  return (
    <>
      <div className="row story-filters">
        <div className="level-filters" role="group" aria-label="Filter by level">
          <button aria-pressed={level === "all"} onClick={() => setLevel("all")}>All ({stories.length})</button>
          {LEVELS.map((l) => {
            const n = stories.filter((s) => s.level === l).length;
            return n ? <button key={l} aria-pressed={level === l} onClick={() => setLevel(l)}>{l} ({n})</button> : null;
          })}
        </div>
        <label className="new-filter">
          <input type="checkbox" checked={onlyNew} disabled={!attempts} onChange={e => setOnlyNew(e.target.checked)} />
          Not started
        </label>
      </div>
      {onlyNew && !attempts ? <p role="status">Loading progress…</p> : (
        <section className="list">
          {shown.length === 0 && <p role="status">You’ve practiced every story in this selection.</p>}
          {shown.map((s) => (
            <Link key={s.id} className="dcard" href={`/${script}/${s.id}`}>
              <div className="row">
                <h2>{s.title}</h2>
                <span className="tag">{s.level}</span>
              </div>
              <p className="pv" lang="ja">{s.preview}</p>
              <div className="foot">
                <span className="meta">{s.sentences} sentences, {s.words} words</span>
                <StoryStatus textKey={`${script}:${s.id}`} />
              </div>
            </Link>
          ))}
        </section>
      )}
    </>
  );
}
