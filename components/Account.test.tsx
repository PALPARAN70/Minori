import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import AccountMenu from "./AccountMenu";
import AppProvider from "./AppProvider";
import LoginForm from "./LoginForm";
import MigrateBanner from "./MigrateBanner";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a>,
}));

describe("without Supabase settings (guest mode)", () => {
  it("explains that accounts are not set up and hides account controls", () => {
    localStorage.setItem("minori:attempts:v1", JSON.stringify([{ id: "x", script: "kanji", textKey: "kanji:my-day", title: "t", mode: "word", score: 1, total: 2, pct: 50, at: 1 }]));
    const { container } = render(
      <AppProvider>
        <AccountMenu />
        <MigrateBanner />
        <LoginForm />
      </AppProvider>,
    );
    expect(screen.getByText(/aren’t set up on this copy/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull();
    expect(container.querySelector(".banner")).toBeNull(); // nothing to import without an account
  });
});
