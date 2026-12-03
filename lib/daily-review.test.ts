import { describe, expect, it } from "vitest";
import { latestMisses, reviewSchedule, type ReviewRound } from "./daily-review";
import type { Attempt } from "./progress";

const time = (day: string) => new Date(day + "T12:00:00").getTime();
const seed = { at: time("2026-12-29"), title: "Class", script: "kanji" as const, k: "先生", r: "sensei" };
const round = (day: string, ok = true): ReviewRound => ({
  id: day, day, at: time(day), answers: [{ ...seed, ok }],
});

describe("daily review", () => {
  it("schedules tomorrow, then 3, 7 and 14 calendar days, and graduates the reading", () => {
    const events: ReviewRound[] = [];
    for (const due of ["2026-12-30", "2027-01-02", "2027-01-09", "2027-01-23"]) {
      expect(reviewSchedule([seed], events)[0].due).toBe(due);
      events.push(round(due), round(due));
    }
    expect(reviewSchedule([seed], events)).toEqual([]);
  });

  it("restarts after a missed review or a newer practice mistake", () => {
    const events = [round("2026-12-30"), round("2027-01-02", false)];
    expect(reviewSchedule([seed], events)[0]).toMatchObject({ due: "2027-01-03", step: 0 });
    expect(reviewSchedule([{ ...seed, at: time("2027-01-08") }], events)[0]).toMatchObject({ due: "2027-01-09", step: 0 });
  });

  it("picks the latest miss per script and reading and skips legacy and correct answers", () => {
    const attempt: Attempt = { id: "1", textKey: "kanji:class", mode: "word", score: 1, total: 2, pct: 50,
      ...seed, detail: [{ k: seed.k, r: seed.r, ok: false, a: "", w: 0 }, { k: "人", r: "hito", ok: true, a: "hito", w: 1 }] };
    const later = { ...attempt, at: attempt.at + 100 };
    expect(latestMisses([later, attempt, { ...later, detail: undefined }])).toEqual([{ ...seed, at: later.at }]);
  });
});
