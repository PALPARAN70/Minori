import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AppProvider from "./AppProvider";
import TextHub from "./TextHub";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a>,
}));

const words = [{ text: "私", reading: "わたし", punct: "。", meaning: "" }];
const respond = (body: unknown) => ({ ok: true, json: async () => body });

beforeEach(() => {
  localStorage.clear();
  push.mockClear();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respond({ words })));
});

const saved = () => JSON.parse(localStorage.getItem("minori:texts:v1")!)[0];
const open = async () => {
  const user = userEvent.setup();
  render(<AppProvider><TextHub script="kanji" /></AppProvider>);
  await user.type(await screen.findByLabelText("Japanese text"), "私は学生です。");
  return user;
};

describe("TextHub title", () => {
  it("saves the text under the title you typed", async () => {
    const user = await open();
    await user.type(screen.getByLabelText("Title"), "My diary");
    await user.click(screen.getByRole("button", { name: "Create practice" }));
    await waitFor(() => expect(push).toHaveBeenCalled());
    expect(saved()).toMatchObject({ title: "My diary", script: "kanji" });
  });

  it("falls back to the start of the text when the title is left blank", async () => {
    const user = await open();
    await user.click(screen.getByRole("button", { name: "Create practice" }));
    await waitFor(() => expect(push).toHaveBeenCalled());
    expect(saved().title).toBe("私は学生です。");
  });

  it("fills the title from a Wikipedia import and keeps it editable", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respond({ query: { pages: { 1: { title: "東京", extract: "東京は日本の首都です。" } } } })));
    render(<AppProvider><TextHub script="kanji" /></AppProvider>);
    await user.type(await screen.findByLabelText("Wikipedia article title"), "東京");
    await user.click(screen.getByRole("button", { name: "Import from Wikipedia" }));
    await waitFor(() => expect(screen.getByLabelText("Title")).toHaveValue("東京"));
    expect(screen.getByLabelText("Japanese text")).toHaveValue("東京は日本の首都です。");
  });
});
