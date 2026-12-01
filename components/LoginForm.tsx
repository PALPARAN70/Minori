"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "./AppProvider";

export default function LoginForm() {
  const router = useRouter();
  const { user, enabled, ready } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!enabled) {
    return <p className="note">Accounts aren’t set up on this copy of the app yet. Everything still works and is saved in this browser. See the README to connect Supabase.</p>;
  }
  if (!ready) return null;
  if (user) {
    return (
      <section className="card stack">
        <p>You’re signed in as <strong>{user.email}</strong>.</p>
        <div className="btns">
          <button className="pri" onClick={() => router.push("/")}>Go to dashboard</button>
          <button onClick={() => getSupabase().auth.signOut()}>Sign out</button>
        </div>
      </section>
    );
  }

  const callback = () => `${window.location.origin}/auth/callback`;
  const run = async (fn: () => Promise<{ ok: boolean; text: string; done?: boolean }>) => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await fn();
      if (r.done) router.push("/");
      else setMsg(r);
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Something went wrong. Try again." });
    } finally {
      setBusy(false);
    }
  };

  const signIn = (e: FormEvent) => {
    e.preventDefault();
    return run(async () => {
      const { error } = await getSupabase().auth.signInWithPassword({ email, password });
      if (error) throw error;
      return { ok: true, text: "", done: true };
    });
  };
  const signUp = () =>
    run(async () => {
      const { data, error } = await getSupabase().auth.signUp({ email, password, options: { emailRedirectTo: callback() } });
      if (error) throw error;
      return data.session
        ? { ok: true, text: "", done: true }
        : { ok: true, text: "Check your email to confirm your account, then sign in." };
    });
  const magicLink = () =>
    run(async () => {
      const { error } = await getSupabase().auth.signInWithOtp({ email, options: { emailRedirectTo: callback() } });
      if (error) throw error;
      return { ok: true, text: `We sent a sign-in link to ${email}. Open it in this browser.` };
    });

  return (
    <form className="card stack" onSubmit={signIn}>
      <label className="stack">
        <span className="plabel">Email</span>
        <input className="field" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="stack">
        <span className="plabel">Password</span>
        <input className="field" type="password" minLength={8} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {msg && <p className={msg.ok ? "good" : "err"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
      <div className="btns">
        <button className="pri" type="submit" disabled={busy || !email || !password}>Sign in</button>
        <button type="button" onClick={signUp} disabled={busy || !email || password.length < 8}>Create account</button>
      </div>
      <button type="button" onClick={magicLink} disabled={busy || !email}>Email me a sign-in link instead</button>
      <p className="note">Forgot your password? Use the sign-in link, then you’re in. Passwords need at least 8 characters.</p>
    </form>
  );
}
