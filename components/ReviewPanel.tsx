"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Attempt } from "@/lib/progress";
import { mostMissed, trend } from "@/lib/review";
import type { Script } from "@/lib/types";
import { useAuth } from "./AppProvider";
import MistakeDrill from "./MistakeDrill";
import DailyReview from "./DailyReview";

type Filter = "all" | Script;
const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" }, { value: "hiragana", label: "Hiragana" },
  { value: "katakana", label: "Katakana" }, { value: "kanji", label: "Kanji" },
];

export default function ReviewPanel() {
  const { store, ready, attempts, user } = useAuth();
  const [filter, setFilter] = useState<Filter>("all");
  const [details, setDetails] = useState<Attempt[] | null>(null);

  useEffect(() => {
    if (!ready) return;
    let live = true;
    setDetails(null);
    store.loadDetails(100).then((d) => live && setDetails(d)).catch(() => live && setDetails([]));
    return () => { live = false; };
  }, [store, ready]);

  const script = filter === "all" ? undefined : filter;
  const recent = useMemo(() => trend(attempts ?? [], script), [attempts, script]);
  const missed = useMemo(() => mostMissed(details ?? [], script), [details, script]);
  const pcts = recent.map((a) => a.pct);
  const avg = pcts.length ? Math.round(pcts.reduce((s, p) => s + p, 0) / pcts.length) : 0;

  return (
    <div className="stack">
      <div className="row">
        <div className="filters" role="group" aria-label="Script">
          {FILTERS.map((f) => (
            <button key={f.value} className="chip" aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}>{f.label}</button>
          ))}
        </div>
        {missed.length > 0 && <MistakeDrill key={filter} missed={missed} />}
      </div>

      {ready && <DailyReview key={user?.id ?? "guest"} store={store} script={script} attempts={attempts} />}
      <section className="card stack">
        <h2>Scores over time</h2>
        {!attempts ? (
          <p className="note">Loading…</p>
        ) : recent.length === 0 ? (
          <p className="note">No attempts yet. <Link href={`/${script ?? "hiragana"}`}>Choose a story</Link> to start practicing.</p>
        ) : (
          <>
            <p className="stats">
              Last {recent.length} {recent.length === 1 ? "attempt" : "attempts"}: average {avg}%, best {Math.max(...pcts)}%, latest {pcts[pcts.length - 1]}%.
            </p>
            <div className="chart" role="img" aria-label={`Scores of your last ${recent.length} attempts, oldest to newest, from ${Math.min(...pcts)}% to ${Math.max(...pcts)}%`}>
              {recent.map((a) => (
                <i key={a.id} style={{ "--h": `${Math.max(a.pct, 2)}%` } as React.CSSProperties} title={`${a.title}: ${a.pct}%`} />
              ))}
            </div>
          </>
        )}
      </section>

      <section className="card stack">
        <h2>Most missed</h2>
        {details === null ? (
          <p className="note">Loading…</p>
        ) : missed.length === 0 ? (
          <p className="note">Nothing to show yet. This list is built from the answers saved with your last 100 attempts, so it fills in as you practice.</p>
        ) : (
          <div className="hist">
            <table className="t">
              <thead>
                <tr><th scope="col">Word</th><th scope="col">Romaji</th><th scope="col">Missed</th><th scope="col">Rate</th></tr>
              </thead>
              <tbody>
                {missed.map((m) => (
                  <tr key={`${m.script}|${m.k}|${m.r}`}>
                    <td lang="ja">{m.k}</td>
                    <td className="mono">{m.r}</td>
                    <td className="mono">{m.wrong} of {m.total}</td>
                    <td><span className="mono">{m.pct}%</span><span className="bar" aria-hidden="true"><i style={{ width: `${m.pct}%` }} /></span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
