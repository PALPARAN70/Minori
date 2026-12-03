import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import ThemeToggle from "./ThemeToggle";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

describe("ThemeToggle", () => {
  it("applies and remembers Light and Dark, and System clears the choice", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    const control = screen.getByRole("combobox", { name: "Color theme" });
    expect(control).toHaveValue("system");
    await user.selectOptions(control, "dark");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(localStorage.getItem("minori:theme")).toBe("dark");
    await user.selectOptions(control, "light");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    await user.selectOptions(control, "system");
    expect(document.documentElement).not.toHaveAttribute("data-theme");
    expect(localStorage.getItem("minori:theme")).toBeNull();
  });

  it("starts from the saved choice", () => {
    localStorage.setItem("minori:theme", "dark");
    render(<ThemeToggle />);
    expect(screen.getByRole("combobox", { name: "Color theme" })).toHaveValue("dark");
  });
});
