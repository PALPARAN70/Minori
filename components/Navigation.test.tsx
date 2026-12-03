import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Dashboard from "@/app/page";
import SiteHeader from "./SiteHeader";

vi.mock("next/navigation", () => ({ usePathname: () => "/review" }));

describe("site navigation", () => {
  it("links the brand to the dashboard and identifies the current page", () => {
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: "Minori home" })).toHaveAttribute("href", "/");
    const nav = within(screen.getByRole("navigation", { name: "Main navigation" }));
    expect(nav.getByRole("link", { name: "Review" })).toHaveAttribute("aria-current", "page");
    expect(nav.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/");
  });

  it("offers the existing import and saved-text hub for each script from the dashboard", async () => {
    const user = userEvent.setup();
    render(<Dashboard />);
    await user.click(screen.getByRole("button", { name: "Import text" }));
    const chooser = within(screen.getByRole("dialog", { name: "Choose a reading script" }));
    for (const name of ["Hiragana", "Katakana", "Kanji"]) {
      expect(chooser.getByRole("link", { name })).toHaveAttribute("href", `/${name.toLowerCase()}/text`);
    }
    await user.click(chooser.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
