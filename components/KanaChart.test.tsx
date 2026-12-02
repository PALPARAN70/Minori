import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Dashboard from "@/app/page";

describe("dashboard kana charts", () => {
  it.each([
    ["Hiragana", "Hiragana"],
    ["Katakana", "Katakana"],
    ["Kanji", "Hiragana & Katakana"],
  ])("opens the default chart from the %s card", async (script, view) => {
    const user = userEvent.setup();
    render(<Dashboard />);
    const link = screen.getByRole("link", { name: script });
    expect(link).toHaveAttribute("href", `/${script.toLowerCase()}`);
    const card = link.closest("article")!;
    const trigger = within(card).getByRole("button", { name: `${view} chart` });
    expect(link).not.toContainElement(trigger);
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.click(trigger);

    const chart = within(screen.getByRole("dialog", { name: "Kana reference" }));
    expect(chart.getByRole("button", { name: view })).toHaveAttribute("aria-pressed", "true");
    const basic = within(chart.getByRole("list", { name: "Basic kana" }));
    expect(basic.getAllByText(/^[a-z]+$/)).toHaveLength(46);
    expect(Boolean(basic.queryByText("あ"))).toBe(view !== "Katakana");
    expect(Boolean(basic.queryByText("ア"))).toBe(view !== "Hiragana");
    expect(chart.getByRole("heading", { name: "Contracted sounds" })).toBeVisible();
    expect(chart.getAllByText("ji")).toHaveLength(2);

    await user.click(chart.getByRole("button", { name: "Katakana" }));
    expect(basic.queryByText("あ")).toBeNull();
    expect(chart.getByText("ティ")).toBeVisible();
    await user.click(chart.getByRole("button", { name: "Hiragana" }));
    expect(chart.queryByText("ティ")).toBeNull();
    expect(basic.getByText("あ")).toBeVisible();
    await user.click(chart.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
