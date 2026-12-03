import type { SupabaseClient } from "@supabase/supabase-js";
import { allAttempts } from "./progress";
import { loadTexts } from "./storage";
import { localReviewRounds, reviewPrefix } from "./daily-review";
import { reviewRow } from "./store";

const LOCAL_KEYS = ["minori:texts:v1", "mugi:texts:v1", "minori:attempts:v1", "mugi:attempts:v1"];

export const localCounts = () => ({ texts: loadTexts().length, attempts: allAttempts().length });

/** Copies this browser's saved texts and attempts into the signed-in account, then clears the local copy. */
export async function migrateLocal(db: SupabaseClient) {
  const texts = loadTexts();
  const attempts = allAttempts();
  const rounds = localReviewRounds();
  const newIds = new Map(texts.map((t) => [t.id, crypto.randomUUID()]));

  const textRows = texts.map((t) => ({
    id: newIds.get(t.id), script: t.script, title: t.title, tag: t.tag, words: t.words,
    source: t.source ?? null, created_at: new Date(t.createdAt).toISOString(),
  }));
  const attemptRows = attempts.flatMap((a) => {
    if (!(a.total > 0 && a.score >= 0 && a.score <= a.total)) return [];
    const own = /^(\w+):text:(.+)$/.exec(a.textKey);
    let textKey = a.textKey;
    if (own) {
      const id = newIds.get(own[2]);
      if (!id) return []; // its text was deleted
      textKey = `${own[1]}:text:${id}`;
    }
    return [{ script: a.script, text_key: textKey, title: a.title, mode: a.mode, score: a.score, total: a.total, detail: a.detail ?? null, created_at: new Date(a.at).toISOString() }];
  });

  if (rounds.length) {
    const { error } = await db.from("daily_review_rounds").upsert(rounds.map(reviewRow), { onConflict: "id", ignoreDuplicates: true });
    if (error) throw new Error(error.message);
  }
  if (textRows.length) {
    const { error } = await db.from("saved_texts").insert(textRows);
    if (error) throw new Error(error.message);
  }
  if (attemptRows.length) {
    const { error } = await db.from("attempts").insert(attemptRows);
    if (error) throw new Error(error.message);
  }
  LOCAL_KEYS.forEach((k) => localStorage.removeItem(k));
  rounds.forEach(r => localStorage.removeItem(reviewPrefix + r.id));
  return { texts: textRows.length, attempts: attemptRows.length };
}
