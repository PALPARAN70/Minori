import { beforeEach, describe, expect, it } from "vitest";
import { allAttempts, attemptsFor, deleteAttempt, deleteAttemptsFor, recordAttempt, summarize } from "./progress";
import { deleteText, loadTexts, saveText } from "./storage";

const base = { script: "hiragana", textKey: "hiragana:my-morning", title: "My Morning", mode: "word" } as const;
const wait = () => new Promise((r) => setTimeout(r, 3));

beforeEach(() => localStorage.clear());

describe("attempts", () => {
  it("records score, percentage and time, oldest first per text", async () => {
    recordAttempt({ ...base, score: 15, total: 20 });
    await wait();
    recordAttempt({ ...base, score: 18, total: 20 });
    recordAttempt({ ...base, textKey: "hiragana:other", score: 1, total: 2 });
    const mine = attemptsFor(base.textKey);
    expect(mine.map((a) => a.pct)).toEqual([75, 90]);
    expect(mine[0].at).toBeLessThan(mine[1].at);
    expect(allAttempts()).toHaveLength(3);
  });

  it("summarizes progress per script", () => {
    recordAttempt({ ...base, score: 15, total: 20 });
    recordAttempt({ ...base, score: 18, total: 20 });
    recordAttempt({ ...base, textKey: "hiragana:text:ab12", score: 5, total: 10 });
    const keys = ["hiragana:my-morning", "hiragana:my-hobby"];
    expect(summarize(allAttempts(), "hiragana", keys)).toEqual({ attempts: 3, practiced: 1, avgBest: 90, own: 1 });
    expect(summarize(allAttempts(), "kanji", ["kanji:my-day"])).toEqual({ attempts: 0, practiced: 0, avgBest: 0, own: 0 });
  });

  it("deletes the attempts of one text", () => {
    recordAttempt({ ...base, score: 1, total: 2 });
    recordAttempt({ ...base, textKey: "hiragana:text:x", score: 1, total: 2 });
    deleteAttemptsFor("hiragana:text:x");
    expect(allAttempts().map((a) => a.textKey)).toEqual([base.textKey]);
  });

  it("still reads data saved under the old app name", () => {
    localStorage.setItem("mugi:attempts:v1", JSON.stringify([{ id: "x", script: "kanji", textKey: "kanji:my-day", title: "My Day", mode: "word", score: 9, total: 10, pct: 90, at: 1 }]));
    expect(allAttempts()).toHaveLength(1);
    recordAttempt({ ...base, score: 1, total: 2 });
    expect(allAttempts()).toHaveLength(2);
    expect(localStorage.getItem("minori:attempts:v1")).not.toBeNull();
  });
});

describe("saved texts", () => {
  it("saves, lists newest first, deletes, and reads the old key", () => {
    localStorage.setItem("mugi:texts:v1", JSON.stringify([{ id: "old", script: "kanji", title: "Old", tag: "Pasted", words: [], createdAt: 1 }]));
    expect(loadTexts().map((t) => t.id)).toEqual(["old"]);
    const added = saveText({ script: "kanji", title: "New", tag: "Wikipedia", words: [], source: { label: "Wikipedia: 東京", href: "https://ja.wikipedia.org/wiki/%E6%9D%B1%E4%BA%AC" } });
    expect(loadTexts().map((t) => t.title)).toEqual(["New", "Old"]);
    deleteText(added.id);
    expect(loadTexts().map((t) => t.id)).toEqual(["old"]);
  });
});

describe("deleteAttempt", () => {
  it("removes only that attempt", () => {
    const a = recordAttempt({ ...base, score: 1, total: 2, detail: [{ k: "あ", r: "a", a: "a", ok: true, w: 0 }] });
    const b = recordAttempt({ ...base, score: 2, total: 2 });
    expect(allAttempts().find((x) => x.id === a.id)?.detail).toHaveLength(1);
    deleteAttempt(a.id);
    expect(allAttempts().map((x) => x.id)).toEqual([b.id]);
  });
});
