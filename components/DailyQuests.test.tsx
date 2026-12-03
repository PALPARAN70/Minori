import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { localStore } from "@/lib/store";
import AppProvider from "./AppProvider";
import DailyQuests from "./DailyQuests";
import SiteHeader from "./SiteHeader";

vi.mock("next/navigation", () => ({ usePathname: () => "/daily" }));

const stories = [{ id: "class", script: "kanji" as const, title: "Class", level: "Beginner" as const }];
const open = () => render(<AppProvider><SiteHeader /><DailyQuests stories={stories} /></AppProvider>);
const attempt = { script: "kanji" as const, textKey: "kanji:class", title: "Class", mode: "word" as const, total: 1 };

describe("Daily quests", () => {
  beforeEach(() => localStorage.clear());

  it("offers a reading to a new learner and counts a submitted imported reading today", async () => {
    const page = open();
    expect(await screen.findByRole("link", { name: "Start reading" })).toHaveAttribute("href", "/kanji/class");
    expect(await screen.findByText(/Nothing due/)).toBeVisible();
    expect(screen.getByRole("link", { name: "Daily, 1 unfinished quest" })).toHaveTextContent("1");
    page.unmount();
    await localStore.recordAttempt({ ...attempt, textKey: "kanji:text:custom", title: "My postcard", score: 1 });
    open();
    expect(await screen.findByText("You finished My postcard today.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Daily" })).toHaveTextContent(/^Daily$/);
    expect(screen.queryByRole("link", { name: "Start reading" })).toBeNull();
  });

  it.each([false, true])("updates the badge after review when today's reading is complete: %s", async finishedReading => {
    const user = userEvent.setup();
    const miss = await localStore.recordAttempt({ ...attempt, score: 0,
      detail: [{ k: "人", r: "hito", ok: false, w: 0, a: "" }] });
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    localStorage.setItem("minori:attempts:v1", JSON.stringify([{ ...miss, at: yesterday.getTime() }]));
    if (finishedReading) await localStore.recordAttempt({ ...attempt, score: 1 });
    open();
    expect(await screen.findByRole("link", { name: finishedReading ? "Daily, 1 unfinished quest" : "Daily, 2 unfinished quests" })).toBeVisible();
    await user.click(await screen.findByRole("button", { name: "Start daily review" }));
    const dialog = within(screen.getByRole("dialog"));
    await user.type(dialog.getByRole("textbox"), "hito");
    await user.click(dialog.getByRole("button", { name: "Check answers" }));
    await user.click(dialog.getByRole("button", { name: "Close" }));
    expect(await screen.findByText(/Reviewed today/)).toBeVisible();
    expect(screen.getByRole("link", { name: finishedReading ? "Daily" : "Daily, 1 unfinished quest" })).toBeVisible();
  });
});
