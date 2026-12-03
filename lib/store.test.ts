import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it } from "vitest";
import { migrateLocal } from "./migrate";
import { localStore, supabaseStore } from "./store";

type Call = [string, ...unknown[]];

/** Records every query-builder call and answers with canned results keyed "table.operation". */
type QueryResult = { data?: unknown; count?: number; error?: { message: string } | null };
function fakeDb(results: Record<string, QueryResult | ((calls: Call[]) => QueryResult)>) {
  const log: { table: string; calls: Call[] }[] = [];
  const db = {
    from(table: string) {
      const entry = { table, calls: [] as Call[] };
      log.push(entry);
      const builder: unknown = new Proxy({}, {
        get(_t, prop: string) {
          if (prop === "then") {
            return (resolve: (v: unknown) => void) => {
              const op = entry.calls.find((c) => ["insert", "upsert", "delete", "select"].includes(c[0]))![0];
              const result = results[`${table}.${op}`];
              resolve({ data: null, error: null, ...(typeof result === "function" ? result(entry.calls) : result) });
            };
          }
          return (...args: unknown[]) => { entry.calls.push([prop, ...args]); return builder; };
        },
      });
      return builder;
    },
  };
  return { db: db as unknown as SupabaseClient, log };
}

const ID = "11111111-1111-4111-8111-111111111111";
const textRow = { id: ID, script: "kanji", title: "T", tag: "Wikipedia", words: [], source: { label: "L", href: "h" }, created_at: "2026-01-01T00:00:00Z" };
const attemptRow = { id: "a1", script: "kanji", text_key: `kanji:text:${ID}`, title: "T", mode: "word", score: 9, total: 10, pct: 90, created_at: "2026-01-02T00:00:00Z" };

describe("supabaseStore", () => {
  it("loads missed readings and dated review rounds and retries a save with the same id", async () => {
    const created_at = new Date(attemptRow.created_at).toISOString();
    const reading = { script: "kanji" as const, k: "本", r: "hon" };
    const answers = [{ ...reading, ok: true }];
    const row = { id: ID, day: "2026-01-02", created_at, answers };
    const page = (data: unknown[]) => (calls: Call[]) => ({
      data: calls.find(c => c[0] === "range")?.[1] === 0 ? data : [],
    });
    const { db, log } = fakeDb({
      "daily_review_misses.select": page([{ ...reading, title: "Books", created_at }]),
      "daily_review_rounds.select": page([row]),
    });
    const store = supabaseStore(db);
    const { seeds, rounds } = await store.loadDailyReview();
    expect(seeds[0]).toEqual({ ...reading, title: "Books", at: Date.parse(created_at) });
    expect(rounds[0]).toEqual({ id: ID, day: row.day, answers, at: Date.parse(created_at) });
    await store.saveReviewRound(rounds[0]);
    expect(log.at(-1)?.calls).toContainEqual(["upsert", row, { onConflict: "id", ignoreDuplicates: true }]);
  });
  it("lists a script's texts newest first and maps rows", async () => {
    const { db, log } = fakeDb({ "saved_texts.select": { data: [textRow] } });
    const [t] = await supabaseStore(db).listTexts("kanji");
    expect(t).toMatchObject({ id: ID, title: "T", createdAt: Date.parse(textRow.created_at), source: { label: "L", href: "h" } });
    expect(log[0].calls).toContainEqual(["eq", "script", "kanji"]);
    expect(log[0].calls).toContainEqual(["order", "created_at", { ascending: false }]);
  });

  it("does not query for ids that are not UUIDs (guest-mode ids)", async () => {
    const { db, log } = fakeDb({});
    expect(await supabaseStore(db).getText("ab12cd34")).toBeUndefined();
    expect(log).toHaveLength(0);
  });

  it("inserts a text without sending a user id, and returns the saved row", async () => {
    const { db, log } = fakeDb({ "saved_texts.insert": { data: textRow } });
    const saved = await supabaseStore(db).saveText({ script: "kanji", title: "T", tag: "Wikipedia", words: [], source: undefined });
    const payload = log[0].calls.find((c) => c[0] === "insert")![1] as Record<string, unknown>;
    expect(payload).toEqual({ script: "kanji", title: "T", tag: "Wikipedia", words: [], source: null });
    expect(saved.id).toBe(ID);
  });

  it("records an attempt and maps text_key, pct and time", async () => {
    const { db, log } = fakeDb({ "attempts.insert": { data: attemptRow } });
    const a = await supabaseStore(db).recordAttempt({ script: "kanji", textKey: `kanji:text:${ID}`, title: "T", mode: "word", score: 9, total: 10 });
    expect(log[0].calls.find((c) => c[0] === "insert")![1]).toEqual({ script: "kanji", text_key: `kanji:text:${ID}`, title: "T", mode: "word", score: 9, total: 10, detail: null });
    expect(a).toMatchObject({ textKey: `kanji:text:${ID}`, pct: 90, at: Date.parse(attemptRow.created_at) });
  });

  it("deletes a text's attempts, then the text", async () => {
    const { db, log } = fakeDb({});
    await supabaseStore(db).deleteText({ id: ID, script: "kanji", title: "T", tag: "x", words: [], createdAt: 1 });
    expect(log.map((l) => l.table)).toEqual(["attempts", "saved_texts"]);
    expect(log[0].calls).toContainEqual(["eq", "text_key", `kanji:text:${ID}`]);
  });

  it("surfaces database errors", async () => {
    const { db } = fakeDb({ "attempts.select": { error: { message: "boom" } } });
    await expect(supabaseStore(db).listAttempts()).rejects.toThrow("boom");
  });
});

describe("migrateLocal", () => {
  beforeEach(() => localStorage.clear());

  it("preserves guest review dates and keeps the guest round if import fails", async () => {
    const round = { id: ID, at: Date.now(), day: "2026-01-02", answers: [{ script: "hiragana" as const, k: "あ", r: "a", ok: true }] };
    await localStore.saveReviewRound(round);
    const failed = fakeDb({ "daily_review_rounds.upsert": { error: { message: "offline" } } });
    await expect(migrateLocal(failed.db)).rejects.toThrow("offline");
    expect((await localStore.loadDailyReview()).rounds).toEqual([round]);
    const ok = fakeDb({});
    await migrateLocal(ok.db);
    expect(ok.log[0].calls[0][1]).toMatchObject([{ id: ID, day: round.day, answers: round.answers }]);
    expect((await localStore.loadDailyReview()).rounds).toEqual([]);
  });

  it("moves guest data into the account, remapping text ids and dropping orphans", async () => {
    localStorage.setItem("minori:texts:v1", JSON.stringify([{ id: "ab12cd34", script: "kanji", title: "Mine", tag: "Pasted", words: [{ text: "私", reading: "わたし", punct: "", meaning: "" }], createdAt: 1000 }]));
    const att = (textKey: string) => ({ id: textKey, script: "kanji", textKey, title: "x", mode: "word", score: 1, total: 2, pct: 50, at: 2000 });
    localStorage.setItem("minori:attempts:v1", JSON.stringify([att("kanji:my-day"), att("kanji:text:ab12cd34"), att("kanji:text:gone")]));
    const { db, log } = fakeDb({});

    expect(await migrateLocal(db)).toEqual({ texts: 1, attempts: 2 });

    const texts = log[0].calls.find((c) => c[0] === "insert")![1] as { id: string }[];
    expect(texts[0].id).toMatch(/^[0-9a-f-]{36}$/);
    const rows = log[1].calls.find((c) => c[0] === "insert")![1] as { text_key: string }[];
    expect(rows.map((r) => r.text_key)).toEqual(["kanji:my-day", `kanji:text:${texts[0].id}`]);
    expect(localStorage.getItem("minori:texts:v1")).toBeNull();
    expect(localStorage.getItem("minori:attempts:v1")).toBeNull();
  });
});

describe("supabaseStore attempts: review and delete", () => {
  const detail = [{ k: "あ", r: "a", a: "a", ok: true, w: 0 }];

  it("lists attempts without the bulky answers", async () => {
    const { db, log } = fakeDb({ "attempts.select": { data: [attemptRow] } });
    await supabaseStore(db).listAttempts();
    expect(log[0].calls.find((c) => c[0] === "select")![1]).not.toContain("detail");
  });

  it("includes completions past the server row cap, ordered by time", async () => {
    const { db, log } = fakeDb({ "attempts.select": calls =>
      calls.some(([op]) => op === "gt")
        ? { data: [{ ...attemptRow, id: "b", created_at: "2025-01-01T00:00:00Z" }], count: 1 }
        : { data: [{ ...attemptRow, id: "a" }], count: 2 },
    });
    expect((await supabaseStore(db).listAttempts()).map(a => a.id)).toEqual(["b", "a"]);
    expect(log[1].calls).toContainEqual(["gt", "id", "a"]);
  });

  it("saves the answers with an attempt and loads them on demand", async () => {
    const saved = fakeDb({ "attempts.insert": { data: { ...attemptRow, detail } } });
    const a = await supabaseStore(saved.db).recordAttempt({ script: "kanji", textKey: "kanji:my-day", title: "T", mode: "word", score: 1, total: 1, detail });
    expect(saved.log[0].calls.find((c) => c[0] === "insert")![1]).toMatchObject({ detail });
    expect(a.detail).toEqual(detail);

    const loaded = fakeDb({ "attempts.select": { data: { detail } } });
    expect(await supabaseStore(loaded.db).attemptDetail(ID)).toEqual(detail);
    expect(await supabaseStore(fakeDb({}).db).attemptDetail("ab12cd34")).toBeUndefined();
  });

  it("deletes one attempt by id", async () => {
    const { db, log } = fakeDb({});
    await supabaseStore(db).deleteAttempt(ID);
    expect(log[0].table).toBe("attempts");
    expect(log[0].calls).toContainEqual(["eq", "id", ID]);
  });
});

describe("supabaseStore.loadDetails", () => {
  it("asks for recent attempts that saved answers, newest first from the database, returned oldest first", async () => {
    const detail = [{ k: "あ", r: "a", a: "", ok: false, w: 0 }];
    const { db, log } = fakeDb({ "attempts.select": { data: [{ ...attemptRow, id: "new", created_at: "2026-02-01T00:00:00Z", detail }, { ...attemptRow, id: "old", detail }] } });
    const list = await supabaseStore(db).loadDetails(50);
    expect(list.map((a) => a.id)).toEqual(["old", "new"]);
    expect(list[0].detail).toEqual(detail);
    expect(log[0].calls).toContainEqual(["not", "detail", "is", null]);
    expect(log[0].calls).toContainEqual(["limit", 50]);
  });
});
