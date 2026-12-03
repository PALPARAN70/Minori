import type { SupabaseClient } from "@supabase/supabase-js";
import {
  allAttempts, deleteAttempt as deleteLocalAttempt, deleteAttemptsFor, recordAttempt as recordLocalAttempt,
  type Attempt, type AttemptUnit,
} from "./progress";
import { deleteText as deleteLocalText, getText as getLocalText, loadTexts, saveText as saveLocalText, type SavedText } from "./storage";
import type { Script, Word } from "./types";
import { deviceDrafts } from "./practice-drafts";
import { latestMisses, localReviewRounds, reviewPrefix, type ReviewRound, type ReviewSeed } from "./daily-review";

export type NewAttempt = Omit<Attempt, "id" | "pct" | "at">;
export type NewText = Omit<SavedText, "id" | "createdAt">;

export function withDeviceDrafts(store: Store, owner: string) {
  const drafts = deviceDrafts(owner);
  return {
    ...store, drafts,
    async deleteText(text: SavedText) {
      await store.deleteText(text);
      drafts.remove(`${text.script}:text:${text.id}`);
    },
  };
}

/** Where saved texts and attempts live: this browser (guests) or the user's Supabase account. */
export interface Store {
  listTexts(script?: Script): Promise<SavedText[]>;
  getText(id: string): Promise<SavedText | undefined>;
  saveText(t: NewText): Promise<SavedText>;
  deleteText(t: SavedText): Promise<void>;
  /** Attempts for the history table. Signed-in lists leave out the answers; load them with attemptDetail. */
  listAttempts(): Promise<Attempt[]>;
  recordAttempt(a: NewAttempt): Promise<Attempt>;
  deleteAttempt(id: string): Promise<void>;
  attemptDetail(id: string): Promise<AttemptUnit[] | undefined>;
  /** The most recent attempts that saved their answers, oldest first. Used by the review page. */
  loadDetails(limit?: number): Promise<Attempt[]>;
  loadDailyReview(): Promise<{ seeds: ReviewSeed[]; rounds: ReviewRound[] }>;
  saveReviewRound(round: ReviewRound): Promise<void>;
}

export const localStore: Store = {
  loadDailyReview: async () => ({ seeds: latestMisses(allAttempts()), rounds: localReviewRounds() }),
  saveReviewRound: async round => localStorage.setItem(reviewPrefix + round.id, JSON.stringify(round)),
  listTexts: async (script) => loadTexts().filter((t) => !script || t.script === script),
  getText: async (id) => getLocalText(id),
  saveText: async (t) => saveLocalText(t),
  deleteText: async (t) => {
    deleteLocalText(t.id);
    deleteAttemptsFor(`${t.script}:text:${t.id}`);
  },
  listAttempts: async () => allAttempts().sort((a, b) => a.at - b.at),
  recordAttempt: async (a) => recordLocalAttempt(a),
  deleteAttempt: async (id) => deleteLocalAttempt(id),
  attemptDetail: async (id) => allAttempts().find((a) => a.id === id)?.detail,
  loadDetails: async (limit = 100) => allAttempts().filter((a) => a.detail).sort((a, b) => a.at - b.at).slice(-limit),
};

interface TextRow { id: string; script: Script; title: string; tag: string; words: Word[]; source: SavedText["source"] | null; created_at: string }
interface AttemptRow {
  id: string; script: Script; text_key: string; title: string; mode: Attempt["mode"];
  score: number; total: number; pct: number; created_at: string; detail?: AttemptUnit[] | null;
}

const toText = (r: TextRow): SavedText => ({
  id: r.id, script: r.script, title: r.title, tag: r.tag, words: r.words,
  source: r.source ?? undefined, createdAt: Date.parse(r.created_at),
});
const toAttempt = (r: AttemptRow): Attempt => ({
  id: r.id, script: r.script, textKey: r.text_key, title: r.title, mode: r.mode,
  score: r.score, total: r.total, pct: r.pct, at: Date.parse(r.created_at), detail: r.detail ?? undefined,
});

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ATTEMPT_COLUMNS = "id,script,text_key,title,mode,score,total,pct,created_at";

interface SeedRow { script: Script; k: string; r: string; title: string; created_at: string }
interface RoundRow { id: string; created_at: string; day: string; answers: ReviewRound["answers"] }
export const reviewRow = (round: ReviewRound): RoundRow => ({
  id: round.id, created_at: new Date(round.at).toISOString(), day: round.day, answers: round.answers,
});

async function readReviewPages<T>(page: (start: number) => PromiseLike<{
  data: T[] | null; error: { message: string } | null;
}>) {
  const rows: T[] = [];
  while (true) {
    const batch = check(await page(rows.length));
    if (!batch.length) return rows;
    rows.push(...batch);
  }
}

/** Row-level security in supabase/schema.sql limits every query here to the signed-in user's own rows. */
export const supabaseStore = (db: SupabaseClient): Store => ({
  async loadDailyReview() {
    const [seeds, rounds] = await Promise.all([
      readReviewPages<SeedRow>(start => db.from("daily_review_misses").select("*")
        .order("script").order("k").order("r").range(start, start + 499)),
      readReviewPages<RoundRow>(start => db.from("daily_review_rounds").select("id,created_at,day,answers")
        .order("id").range(start, start + 499)),
    ]);
    return {
      seeds: seeds.map(({ created_at, ...s }) => ({ ...s, at: Date.parse(created_at) })),
      rounds: rounds.map(({ created_at, ...r }) => ({ ...r, at: Date.parse(created_at) })),
    };
  },
  async saveReviewRound(round) {
    check(await db.from("daily_review_rounds").upsert(reviewRow(round), { onConflict: "id", ignoreDuplicates: true }));
  },
  async listTexts(script) {
    let q = db.from("saved_texts").select("*").order("created_at", { ascending: false });
    if (script) q = q.eq("script", script);
    return check<TextRow[]>(await q).map(toText);
  },
  async getText(id) {
    if (!UUID.test(id)) return undefined; // ids from guest mode are not UUIDs
    const row = check<TextRow | null>(await db.from("saved_texts").select("*").eq("id", id).maybeSingle());
    return row ? toText(row) : undefined;
  },
  async saveText(t) {
    const row = check<TextRow>(
      await db.from("saved_texts").insert({ script: t.script, title: t.title, tag: t.tag, words: t.words, source: t.source ?? null }).select().single(),
    );
    return toText(row);
  },
  async deleteText(t) {
    check(await db.from("attempts").delete().eq("text_key", `${t.script}:text:${t.id}`));
    check(await db.from("saved_texts").delete().eq("id", t.id));
  },
  async listAttempts() {
    const attempts: Attempt[] = [];
    let afterId: string | undefined;
    // Page through all summaries even when the server caps the number of rows in a response.
    while (true) {
      let query = db.from("attempts").select(ATTEMPT_COLUMNS, { count: "exact" }).order("id").limit(1000);
      if (afterId) query = query.gt("id", afterId);
      const result = await query;
      const page = check<AttemptRow[]>(result);
      attempts.push(...page.map(toAttempt));
      if (!page.length || (result.count == null ? page.length < 1000 : page.length >= result.count)) break;
      afterId = page[page.length - 1].id;
    }
    return attempts.sort((a, b) => a.at - b.at);
  },
  async recordAttempt(a) {
    const row = check<AttemptRow>(
      await db.from("attempts").insert({
        script: a.script, text_key: a.textKey, title: a.title, mode: a.mode, score: a.score, total: a.total, detail: a.detail ?? null,
      }).select().single(),
    );
    return toAttempt(row);
  },
  async deleteAttempt(id) {
    check(await db.from("attempts").delete().eq("id", id));
  },
  async loadDetails(limit = 100) {
    const rows = check<AttemptRow[]>(
      await db.from("attempts").select(`${ATTEMPT_COLUMNS},detail`).not("detail", "is", null).order("created_at", { ascending: false }).limit(limit),
    );
    return rows.map(toAttempt).reverse();
  },
  async attemptDetail(id) {
    if (!UUID.test(id)) return undefined;
    const row = check<{ detail: AttemptUnit[] | null } | null>(await db.from("attempts").select("detail").eq("id", id).maybeSingle());
    return row?.detail ?? undefined;
  },
});
