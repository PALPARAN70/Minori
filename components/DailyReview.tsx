"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "./AppProvider";
import { localDay, type ReviewRound, type ReviewSeed } from "@/lib/daily-review";
import type { Script } from "@/lib/types";
import Modal from "./Modal";
import ReadingRound from "./ReadingRound";

const formatDay = (day: string) => new Date(day + "T12:00:00").toLocaleDateString(undefined, {
  month: "short", day: "numeric",
});

export default function DailyReview({ script, compact = false }: {
  script?: Script; compact?: boolean;
}) {
  const { daily } = useAuth();
  const [round, setRound] = useState<{ id: string; items: ReviewSeed[] } | null>(null);
  if (!daily) return null;
  const { history, today, schedule, retry, saveRound } = daily;
  const error = history === null;
  const filtered = schedule.filter(item => !script || item.script === script);
  const due = filtered.filter(item => item.due <= today);
  const start = () => setRound({ id: crypto.randomUUID(), items: due.slice(0, 5) });
  async function save(results: boolean[]) {
    if (!round) return;
    const at = Date.now();
    const event: ReviewRound = {
      id: round.id, at, day: localDay(at),
      answers: round.items.map(({ script, k, r }, i) => ({ script, k, r, ok: results[i] })),
    };
    await saveRound(event);
  }

  const dialog = (
    <Modal title="Daily review" open={!!round} onClose={() => setRound(null)}>
      {round && <ReadingRound key={round.id} items={round.items} onGrade={save} onClose={() => setRound(null)}
        onNext={due.length ? start : undefined} />}
    </Modal>
  );

  if (compact) {
    if ((!today || !filtered.length || error) && !round) return null;
    return <>
      {due.length > 0 && <button aria-haspopup="dialog" onClick={start}>
        Review {due.length} {due.length === 1 ? "reading" : "readings"}
      </button>}
      {!due.length && filtered.length > 0 && <Link className="next-review" href="/daily">Next review · {formatDay(filtered[0].due)}</Link>}
      {dialog}
    </>;
  }

  return (
    <section className="card stack" aria-label="Daily review">
      <h2>Daily review</h2>
      {!error && !due.length && history?.rounds.some(r => r.day === today && r.answers.some(a => !script || a.script === script)) &&
        <span className="quest-complete">✓ Reviewed today</span>}
      {error ? <div role="alert">Couldn’t load your review schedule. <button onClick={retry}>Try again</button></div>
        : !history ? <p className="note">Loading your schedule…</p>
        : due.length ? <div className="row"><p>{due.length} {due.length === 1 ? "reading is" : "readings are"} due today.</p>
          <button className="pri" aria-haspopup="dialog" onClick={start}>Start daily review</button></div>
        : <p className="note">{filtered.length ? `All caught up. Next review on ${formatDay(filtered[0].due)}.`
          : "Nothing due. Readings you miss in practice appear here the next day."}</p>}
      {dialog}
    </section>
  );
}
