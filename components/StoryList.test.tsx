import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import AppProvider from "./AppProvider";
import StoryList, { type StoryCard } from "./StoryList";
import { localStore } from "@/lib/store";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a>,
}));

const stories: StoryCard[] = [
  { id: "a", title: "Story A", level: "Beginner", preview: "あ", sentences: 4, words: 10 },
  { id: "b", title: "Story B", level: "Beginner", preview: "い", sentences: 4, words: 12 },
  { id: "c", title: "Story C", level: "Intermediate", preview: "う", sentences: 5, words: 20 },
];

describe("StoryList", () => {
  it("shows a green completion count for saved submissions in either mode", async () => {
    localStorage.clear();
    const entry = { script: "hiragana", textKey: "hiragana:a", title: "Story A", score: 0, total: 2 } as const;
    await localStore.recordAttempt({ ...entry, mode: "word" });
    await localStore.recordAttempt({ ...entry, mode: "char", score: 1 });
    await localStore.recordAttempt({ ...entry, mode: "word", textKey: "hiragana:b" });
    await localStore.recordAttempt({ ...entry, mode: "word", script: "kanji", textKey: "kanji:c" });
    render(<AppProvider><StoryList script="hiragana" stories={stories} /></AppProvider>);
    const card = (name: string) => within(screen.getByRole("link", { name: new RegExp(name) }));
    expect(await card("Story A").findByText("2 completions")).toHaveClass("completed");
    expect(card("Story A").getByText("Best 50%")).toBeVisible();
    expect(card("Story B").getByText("1 completion")).toHaveClass("completed");
    expect(card("Story C").getByText("0 completions")).not.toHaveClass("completed");
    const user = userEvent.setup();
    await user.click(screen.getByRole("checkbox", { name: "Not started" }));
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/hiragana/c");
    await user.click(screen.getByRole("button", { name: "Beginner (2)" }));
    expect(screen.getByRole("status")).toHaveTextContent("every story");
  });

  it("filters stories by level and hides levels with no stories", async () => {
    const user = userEvent.setup();
    render(<AppProvider><StoryList script="hiragana" stories={stories} /></AppProvider>);
    expect(screen.getAllByRole("link")).toHaveLength(3);
    expect(screen.queryByRole("button", { name: /Elementary/ })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Intermediate (1)" }));
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/hiragana/c");
    await user.click(screen.getByRole("button", { name: "All (3)" }));
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });
});
