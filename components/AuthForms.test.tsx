import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  push: vi.fn(),
  session: { current: null as null | { user: { id: string; email: string } } },
  rpc: vi.fn(),
  auth: {
    getSession: vi.fn(), onAuthStateChange: vi.fn(), signUp: vi.fn(), signInWithPassword: vi.fn(),
    resend: vi.fn(), signInWithOtp: vi.fn(), signOut: vi.fn(),
  },
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: m.push }) }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a>,
}));
vi.mock("@/lib/supabase/env", () => ({ supabaseConfigured: true, supabaseUrl: "https://x.supabase.co", supabaseKey: "k" }));
vi.mock("@/lib/supabase/client", () => ({ getSupabase: () => ({ auth: m.auth, rpc: m.rpc }) }));

import AccountPanel from "./AccountPanel";
import AppProvider from "./AppProvider";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";

const callback = () => `${window.location.origin}/auth/callback`;
const page = (ui: ReactNode) => render(<AppProvider>{ui}</AppProvider>);

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  m.session.current = null;
  m.auth.getSession.mockImplementation(async () => ({ data: { session: m.session.current } }));
  m.auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } });
  m.auth.signOut.mockResolvedValue({ error: null });
});

async function fillRegister(user: ReturnType<typeof userEvent.setup>, confirm = "password1") {
  await user.type(await screen.findByLabelText("Email"), "a@b.co");
  await user.type(screen.getByLabelText("Password"), "password1");
  await user.type(screen.getByLabelText("Confirm password"), confirm);
  await user.click(screen.getByRole("button", { name: "Create account" }));
}

describe("Register page", () => {
  it("checks that the two passwords match before contacting Supabase", async () => {
    const user = userEvent.setup();
    page(<RegisterForm />);
    await fillRegister(user, "password2");
    expect(await screen.findByRole("alert")).toHaveTextContent("passwords don’t match");
    expect(m.auth.signUp).not.toHaveBeenCalled();
  });

  it("shows the check-your-email step after sign-up, with a resend button on a short pause", async () => {
    const user = userEvent.setup();
    m.auth.signUp.mockResolvedValue({ data: { user: { identities: [{}] }, session: null }, error: null });
    page(<RegisterForm />);
    await fillRegister(user);
    expect(await screen.findByRole("heading", { name: "Check your email" })).toBeInTheDocument();
    expect(screen.getByText("a@b.co")).toBeInTheDocument();
    expect(m.auth.signUp).toHaveBeenCalledWith({ email: "a@b.co", password: "password1", options: { emailRedirectTo: callback() } });
    expect(screen.getByRole("button", { name: /Resend email \(\d+s\)/ })).toBeDisabled();
  });

  it("warns when the email may already have an account", async () => {
    const user = userEvent.setup();
    m.auth.signUp.mockResolvedValue({ data: { user: { identities: [] }, session: null }, error: null });
    page(<RegisterForm />);
    await fillRegister(user);
    expect(await screen.findByRole("alert")).toHaveTextContent("may already exist");
  });

  it("goes straight in when email confirmation is switched off", async () => {
    const user = userEvent.setup();
    m.auth.signUp.mockResolvedValue({ data: { user: { identities: [{}] }, session: { access_token: "t" } }, error: null });
    page(<RegisterForm />);
    await fillRegister(user);
    await waitFor(() => expect(m.push).toHaveBeenCalledWith("/"));
  });

  it("links to the separate sign-in page", async () => {
    page(<RegisterForm />);
    expect(await screen.findByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
  });
});

describe("Login page", () => {
  const signIn = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(await screen.findByLabelText("Email"), "a@b.co");
    await user.type(screen.getByLabelText("Password"), "password1");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
  };

  it("signs in and goes to the dashboard", async () => {
    const user = userEvent.setup();
    m.auth.signInWithPassword.mockResolvedValue({ error: null });
    page(<LoginForm />);
    await signIn(user);
    await waitFor(() => expect(m.push).toHaveBeenCalledWith("/"));
    expect(m.auth.signInWithPassword).toHaveBeenCalledWith({ email: "a@b.co", password: "password1" });
  });

  it("offers to resend the confirmation email when the address is not confirmed yet", async () => {
    const user = userEvent.setup();
    m.auth.signInWithPassword.mockResolvedValue({ error: Object.assign(new Error("Email not confirmed"), { code: "email_not_confirmed" }) });
    m.auth.resend.mockResolvedValue({ error: null });
    page(<LoginForm />);
    await signIn(user);
    expect(await screen.findByRole("heading", { name: "Check your email" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Resend email" }));
    expect(m.auth.resend).toHaveBeenCalledWith({ type: "signup", email: "a@b.co", options: { emailRedirectTo: callback() } });
    expect(await screen.findByText("We sent another email.")).toBeInTheDocument();
  });

  it("shows other sign-in errors and links to the separate register page", async () => {
    const user = userEvent.setup();
    m.auth.signInWithPassword.mockResolvedValue({ error: new Error("Invalid login credentials") });
    page(<LoginForm />);
    expect(await screen.findByRole("link", { name: "Create an account" })).toHaveAttribute("href", "/register");
    await signIn(user);
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid login credentials");
  });
});

describe("Account page", () => {
  it("deletes the account only after the email is typed, then signs out", async () => {
    const user = userEvent.setup();
    m.session.current = { user: { id: "u1", email: "me@mail.co" } };
    m.rpc.mockResolvedValue({ error: null });
    page(<AccountPanel />);
    await user.click(await screen.findByRole("button", { name: "Delete my account" }));
    const dialog = await screen.findByRole("dialog", { name: "Delete your account?" });
    const confirm = within(dialog).getByRole("button", { name: "Delete my account" });
    expect(confirm).toBeDisabled();
    await user.type(within(dialog).getByLabelText("Your email address"), "ME@mail.co");
    expect(confirm).toBeEnabled();
    await user.click(confirm);
    await waitFor(() => expect(m.rpc).toHaveBeenCalledWith("delete_my_account"));
    await waitFor(() => expect(m.push).toHaveBeenCalledWith("/"));
    expect(m.auth.signOut).toHaveBeenCalled();
  });
});
