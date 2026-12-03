import { describe, expect, it } from "vitest";
import type { Attempt } from "@/lib/progress";
import { nextStory } from "./ContinueLearning";

const stories = [
  { id: "a", title: "A", script: "hiragana", level: "Beginner" },
  { id: "b", title: "B", script: "hiragana", level: "Beginner" },
  { id: "c", title: "C", script: "hiragana", level: "Elementary" },
  { id: "d", title: "D", script: "kanji", level: "Beginner" },
] as const;
function attempt(textKey: string, at: number): Attempt {
  return { id: String(at), textKey, at, script: textKey.startsWith("kanji:") ? "kanji" : "hiragana",
    title: "Story", mode: "word", pct: 100, score: 1, total: 1 };
}
describe("Continue learning", () => {
  it("uses the latest attempt and wraps to an unstarted story at the same level", () => {
    expect(nextStory([...stories], [attempt("hiragana:b", 3), attempt("kanji:d", 1)])?.id).toBe("a");
  });
  it("handles imported attempts, exhausted levels and completed scripts", () => {
    expect(nextStory([...stories], [attempt("hiragana:text:old", 1)])?.id).toBe("a");
    const history = ["hiragana:a", "hiragana:b"].map(attempt);
    expect(nextStory([...stories], history)?.id).toBe("c");
    history.push(attempt("hiragana:c", 3));
    expect(nextStory([...stories], history)?.id).toBe("d");
    expect(nextStory([...stories], [...history, attempt("kanji:d", 4)])).toBeUndefined();
    expect(nextStory([...stories], [])).toBeUndefined();
  });
});
