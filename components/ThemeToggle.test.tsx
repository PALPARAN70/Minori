import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ThemeToggle from "./ThemeToggle";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

describe("ThemeToggle", () => {
  it("switches to the opposite theme in one click and remembers it", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    const control = screen.getByRole("switch", { name: "Dark mode" });
    expect(control).not.toBeChecked();
    expect(control).toHaveAttribute("title", "Switch to dark mode");
    await user.click(control);
    expect(control).toBeChecked();
    expect(control).toHaveAttribute("title", "Switch to light mode");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(localStorage.getItem("minori:theme")).toBe("dark");
    await user.click(control);
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(localStorage.getItem("minori:theme")).toBe("light");
  });

  it("starts from the saved choice", () => {
    localStorage.setItem("minori:theme", "dark");
    render(<ThemeToggle />);
    expect(screen.getByRole("switch", { name: "Dark mode" })).toBeChecked();
  });

  it("uses the device theme until a choice is made", async () => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const mock = vi.spyOn(window, "matchMedia").mockReturnValue({ ...media, matches: true });
    try {
      const user = userEvent.setup();
      render(<ThemeToggle />);
      const toggle = screen.getByRole("switch", { name: "Dark mode" });
      expect(toggle).toBeChecked();
      await user.click(toggle);
      expect(document.documentElement).toHaveAttribute("data-theme", "light");
    } finally { mock.mockRestore(); }
  });
});
