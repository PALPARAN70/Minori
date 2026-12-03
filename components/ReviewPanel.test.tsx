import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { localStore } from "@/lib/store";
import AppProvider from "./AppProvider";
import ReviewPanel from "./ReviewPanel";

function renderReview() {
  return render(<AppProvider><ReviewPanel /></AppProvider>);
}

describe("Practice my mistakes", () => {
  beforeEach(() => localStorage.clear());

  it("saves a due reading and keeps the new schedule after reopening Review", async () => {
    const user = userEvent.setup();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const attempt = await localStore.recordAttempt({
      script: "hiragana", textKey: "hiragana:test", title: "Class", mode: "word", score: 0, total: 1,
      detail: [{ k: "し", r: "shi", a: "", ok: false, w: 0 }],
    });
    localStorage.setItem("minori:attempts:v1", JSON.stringify([{ ...attempt, at: yesterday.getTime() }]));
    const view = renderReview();
    await user.click(await screen.findByRole("button", { name: "Start daily review" }));
    const dialog = within(screen.getByRole("dialog", { name: "Daily review" }));
    await user.type(dialog.getByRole("textbox"), "si");
    await user.click(dialog.getByRole("button", { name: "Check answers" }));
    expect(await dialog.findByRole("status")).toHaveTextContent("1 of 1 correct");
    await user.click(dialog.getByRole("button", { name: "Close" }));
    view.unmount();
    renderReview();
    expect(await screen.findByText(/All caught up/)).toBeVisible();
    expect((await localStore.loadDailyReview()).rounds[0].answers[0].ok).toBe(true);
  });

  it("builds filtered rounds from saved answers and grades alternate spellings", async () => {
    const user = userEvent.setup();
    const words = [["は", "wa"], ["し", "shi"], ["ねこ", "neko"], ["きょう", "kyou"], ["すし", "sushi"], ["うみ", "umi"]];
    await localStore.recordAttempt({
      script: "hiragana", textKey: "hiragana:morning", title: "Morning", mode: "word", score: 0, total: words.length,
      detail: words.map(([k, r], w) => ({ k, r, a: "", w, ok: false })),
    });
    await localStore.recordAttempt({
      script: "katakana", textKey: "katakana:cafe", title: "Café", mode: "char", score: 1, total: 2,
      detail: [{ k: "シ", r: "shi", a: "", w: 0, ok: false }, { k: "ス", r: "su", a: "su", w: 0, ok: true }],
    });
    renderReview();
    await user.click(screen.getByRole("button", { name: "Hiragana" }));
    const start = await screen.findByRole("button", { name: "Practice my mistakes" });
    expect(start.compareDocumentPosition(screen.getByRole("heading", { name: "Scores over time" })) &
      Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await user.click(start);
    const drill = within(screen.getByRole("dialog"));
    const firstRound = drill.getAllByRole("textbox");
    expect(firstRound).toHaveLength(5);
    expect(drill.queryByText("Correct reading:")).toBeNull();
    await user.type(firstRound[0], "wrong{Enter}");
    expect(firstRound[1]).toHaveFocus();
    await user.keyboard(" ");
    expect(firstRound[2]).toHaveFocus();
    await user.click(drill.getByRole("button", { name: "Check answers" }));
    expect(drill.getByRole("status")).toHaveTextContent("0 of 5 correct");
    expect(drill.getAllByText("Correct reading:")).toHaveLength(5);
    await user.click(drill.getByRole("button", { name: "Try again" }));
    expect(firstRound[0]).toHaveValue("");
    for (const [kana, romaji] of words) {
      const input = drill.queryByRole("textbox", { name: `Romaji for ${kana} from Morning` });
      if (input) await user.type(input, kana === "は" ? "ha" : kana === "し" ? "si" : romaji);
    }
    await user.click(drill.getByRole("button", { name: "Check answers" }));
    expect(drill.getByRole("status")).toHaveTextContent("5 of 5 correct");
    const previousNames = firstRound.map(input => input.getAttribute("aria-label"));
    await user.click(drill.getByRole("button", { name: "Next round" }));
    const last = drill.getByRole("textbox");
    expect(previousNames).not.toContain(last.getAttribute("aria-label"));
    expect(last).toHaveValue("");
    await user.click(drill.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Katakana" }));
    await user.click(screen.getByRole("button", { name: "Practice my mistakes" }));
    const filtered = within(screen.getByRole("dialog"));
    await user.type(filtered.getByRole("textbox", { name: "Romaji for シ from Café" }), "si");
    await user.click(filtered.getByRole("button", { name: "Check answers" }));
    expect(filtered.getByRole("status")).toHaveTextContent("1 of 1 correct");
    expect(filtered.queryByRole("button", { name: "Next round" })).toBeNull();
    expect(await localStore.listAttempts()).toHaveLength(2);
  });

  it("offers no drill for a legacy attempt without answer detail", async () => {
    await localStore.recordAttempt({
      script: "kanji", textKey: "kanji:old", title: "Old", mode: "word", score: 0, total: 3,
    });
    renderReview();
    await screen.findByText(/Nothing to show yet/);
    expect(screen.queryByRole("button", { name: "Practice my mistakes" })).toBeNull();
  });
});
