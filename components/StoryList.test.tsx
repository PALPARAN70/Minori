import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import AppProvider from "./AppProvider";
import StoryList, { type StoryCard } from "./StoryList";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a>,
}));

const stories: StoryCard[] = [
  { id: "a", title: "Story A", level: "Beginner", preview: "あ", sentences: 4, words: 10 },
  { id: "b", title: "Story B", level: "Beginner", preview: "い", sentences: 4, words: 12 },
  { id: "c", title: "Story C", level: "Intermediate", preview: "う", sentences: 5, words: 20 },
];

describe("StoryList", () => {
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
