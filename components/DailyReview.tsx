"use client";

import { useEffect, useMemo, useState } from "react";
import { localDay, reviewSchedule, type ReviewRound, type ReviewSeed } from "@/lib/daily-review";
import type { Store } from "@/lib/store";
import type { Attempt } from "@/lib/progress";
import type { Script } from "@/lib/types";
import Modal from "./Modal";
import ReadingRound from "./ReadingRound";

type History = Awaited<ReturnType<Store["loadDailyReview"]>>;
const formatDay = (day: string) => new Date(day + "T12:00:00").toLocaleDateString(undefined, {
  month: "short", day: "numeric",
});

export default function DailyReview({ store, script, attempts, compact = false }: {
  store: Store; script?: Script; attempts: Attempt[] | null; compact?: boolean;
}) {
  const [history, setHistory] = useState<History | null>(null);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [today, setToday] = useState(() => localDay());
  const [round, setRound] = useState<{ id: string; items: ReviewSeed[] } | null>(null);

  useEffect(() => {
    if (!attempts) return;
    let live = true;
    setError(false);
    store.loadDailyReview().then(data => { if (live) setHistory(data); })
      .catch(() => { if (live) setError(true); });
    return () => { live = false; };
  }, [store, reload, attempts]);

  useEffect(() => {
    const update = () => setToday(localDay());
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    const timer = window.setTimeout(update, midnight.getTime() - Date.now() + 1);
    window.addEventListener("focus", update);
    return () => { window.clearTimeout(timer); window.removeEventListener("focus", update); };
  }, [today]);

  const schedule = useMemo(() => history ? reviewSchedule(history.seeds, history.rounds) : [], [history]);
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
    await store.saveReviewRound(event);
    setHistory(h => h && ({ ...h, rounds: [...h.rounds, event] }));
  }

  const dialog = (
    <Modal title="Daily review" open={!!round} onClose={() => setRound(null)}>
      {round && <ReadingRound key={round.id} items={round.items} onGrade={save} onClose={() => setRound(null)}
        onNext={due.length ? start : undefined} />}
    </Modal>
  );

  if (compact) {
    if ((!due.length || error) && !round) return null;
    return <>
      {due.length > 0 && <button aria-haspopup="dialog" onClick={start}>
        Review {due.length} {due.length === 1 ? "reading" : "readings"}
      </button>}
      {dialog}
    </>;
  }

  return (
    <section className="card stack" aria-label="Daily review">
      <h2>Daily review</h2>
      {error ? <div role="alert">Couldn’t load your review schedule. <button onClick={() => setReload(n => n + 1)}>Try again</button></div>
        : !history ? <p className="note">Loading your schedule…</p>
        : due.length ? <div className="row"><p>{due.length} {due.length === 1 ? "reading is" : "readings are"} due today.</p>
          <button className="pri" aria-haspopup="dialog" onClick={start}>Start daily review</button></div>
        : <p className="note">{filtered.length ? `All caught up. Next review on ${formatDay(filtered[0].due)}.`
          : "Nothing due. Readings you miss in practice appear here the next day."}</p>}
      {dialog}
    </section>
  );
}
