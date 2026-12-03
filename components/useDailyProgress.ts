"use client";

import { useEffect, useMemo, useState } from "react";
import { localDay, reviewSchedule, type ReviewRound } from "@/lib/daily-review";
import type { Attempt } from "@/lib/progress";
import type { Store } from "@/lib/store";
import useLocalDay from "./useLocalDay";

type History = Awaited<ReturnType<Store["loadDailyReview"]>>;
const empty: History = { seeds: [], rounds: [] };

export default function useDailyProgress(store: Store, attempts: Attempt[] | null) {
  const today = useLocalDay();
  const [loaded, setLoaded] = useState<{ attempts: Attempt[]; history: History | null }>();
  const [retry, setRetry] = useState(0);
  const hasMisses = useMemo(() => attempts?.some(a => a.score < a.total), [attempts]);
  useEffect(() => {
    if (!attempts || !hasMisses) return;
    let live = true;
    store.loadDailyReview().then(history => { if (live) setLoaded({ attempts, history }); })
      .catch(() => { if (live) setLoaded({ attempts, history: null }); });
    return () => { live = false; };
  }, [store, attempts, hasMisses, retry]);

  const history = !attempts ? undefined : !hasMisses ? empty : loaded?.attempts === attempts ? loaded.history : undefined;
  const schedule = useMemo(() => history ? reviewSchedule(history.seeds, history.rounds) : [], [history]);
  const completed = useMemo(() => attempts?.find(a => localDay(a.at) === today), [attempts, today]);
  const pending = today && history ? Number(!completed) + Number(schedule.some(item => item.due <= today)) : 0;

  async function saveRound(round: ReviewRound) {
    await store.saveReviewRound(round);
    setLoaded(current => {
      if (current?.attempts !== attempts || !current?.history) return current;
      const h = current.history;
      return { attempts: current.attempts, history: { ...h, rounds: [...h.rounds, round] } };
    });
  }
  return { today, history, schedule, completed, pending, saveRound, retry: () => setRetry(n => n + 1) };
}
