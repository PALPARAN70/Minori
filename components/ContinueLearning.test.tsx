import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import type { Attempt } from "@/lib/progress";
import { localStore } from "@/lib/store";
import AppProvider from "./AppProvider";
import ContinueLearning from "./ContinueLearning";
import { nextStory } from "./useReadingChoice";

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
  beforeEach(() => localStorage.clear());

  it.each([true, false])("reviews from the dashboard with another story available: %s", async hasNext => {
    const user = userEvent.setup();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const detail = [{ k: "し", r: "shi", a: "", w: 0, ok: false }];
    const miss = { ...attempt("hiragana:a", yesterday.getTime()), score: 0, pct: 0, detail };
    localStorage.setItem("minori:attempts:v1", JSON.stringify([miss]));
    const renderDashboard = () => render(<AppProvider><ContinueLearning stories={hasNext ? [...stories] : [stories[0]]} /></AppProvider>);
    const view = renderDashboard();
    await user.click(await screen.findByRole("button", { name: "Review 1 reading" }));
    const dialog = within(screen.getByRole("dialog", { name: "Daily review" }));
    await user.type(dialog.getByRole("textbox"), "si");
    await user.click(dialog.getByRole("button", { name: "Check answers" }));
    expect(await dialog.findByRole("status")).toHaveTextContent("1 of 1 correct");
    await user.click(dialog.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("button", { name: /Review \d/ })).toBeNull();
    expect(Boolean(screen.queryByRole("link", { name: "Continue learning" }))).toBe(hasNext);
    expect((await localStore.loadDailyReview()).rounds).toHaveLength(1);
    view.unmount();
  });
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
