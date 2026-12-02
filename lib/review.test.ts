import { describe, expect, it } from "vitest";
import type { Attempt } from "./progress";
import { mostMissed, trend } from "./review";

const unit = (k: string, r: string, ok: boolean, w = 0) => ({ k, r, a: ok ? r : "", ok, w });
const attempt = (id: string, script: Attempt["script"], at: number, pct: number, detail?: Attempt["detail"]): Attempt =>
  ({ id, script, textKey: `${script}:x`, title: "t", mode: "word", score: pct, total: 100, pct, at, detail });

describe("mostMissed", () => {
  const attempts = [
    attempt("1", "hiragana", 1, 50, [unit("きょう", "kyou", false), unit("は", "wa", true), unit("ねこ", "neko", false)]),
    attempt("2", "hiragana", 2, 70, [unit("きょう", "kyou", false), unit("は", "wa", true), unit("ねこ", "neko", true)]),
    attempt("3", "katakana", 3, 90, [unit("コーヒー", "koohii", false)]),
    attempt("4", "hiragana", 4, 80), // saved before answers were kept
  ];

  it("ranks the words you got wrong most, with how often", () => {
    const m = mostMissed(attempts);
    expect(m.map((x) => [x.k, x.wrong, x.total, x.pct])).toEqual([["きょう", 2, 2, 100], ["コーヒー", 1, 1, 100], ["ねこ", 1, 2, 50]]);
  });
  it("can be limited to one script and skips words always right", () => {
    expect(mostMissed(attempts, "katakana").map((x) => x.k)).toEqual(["コーヒー"]);
    expect(mostMissed(attempts).some((x) => x.k === "は")).toBe(false);
  });
});

describe("trend", () => {
  const list = [attempt("a", "kanji", 3, 10), attempt("b", "hiragana", 1, 20), attempt("c", "hiragana", 2, 30)];
  it("returns the latest attempts oldest first, optionally per script", () => {
    expect(trend(list).map((a) => a.id)).toEqual(["b", "c", "a"]);
    expect(trend(list, "hiragana").map((a) => a.id)).toEqual(["b", "c"]);
    expect(trend(list, undefined, 2).map((a) => a.id)).toEqual(["c", "a"]);
  });
});
