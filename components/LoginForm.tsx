"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "./AppProvider";
import { callbackUrl, NotConfigured, SignedIn } from "./AuthParts";
import ConfirmEmail from "./ConfirmEmail";

export default function LoginForm() {
  const router = useRouter();
  const { user, enabled, ready } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [unconfirmed, setUnconfirmed] = useState<string | null>(null);

  if (!enabled) return <NotConfigured />;
  if (!ready) return null;
  if (user) return <SignedIn user={user} />;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMsg(null);
    setUnconfirmed(null);
    try {
      await fn();
    } catch (e) {
      if ((e as { code?: string }).code === "email_not_confirmed") setUnconfirmed(email);
      else setMsg({ ok: false, text: e instanceof Error ? e.message : "Something went wrong. Try again." });
    } finally {
      setBusy(false);
    }
  };

  const signIn = (e: FormEvent) => {
    e.preventDefault();
    return run(async () => {
      const { error } = await getSupabase().auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.push("/");
    });
  };
  const magicLink = () =>
    run(async () => {
      const { error } = await getSupabase().auth.signInWithOtp({ email, options: { emailRedirectTo: callbackUrl() } });
      if (error) throw error;
      setMsg({ ok: true, text: `We sent a sign-in link to ${email}. Open it in this browser.` });
    });

  return (
    <>
      <form className="card stack" onSubmit={signIn}>
        <label className="stack">
          <span className="plabel">Email</span>
          <input className="field" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="stack">
          <span className="plabel">Password</span>
          <input className="field" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {msg && <p className={msg.ok ? "good" : "err"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
        <div>
          <button className="pri big" type="submit" disabled={busy || !email || !password}>Sign in</button>
        </div>
        <button type="button" onClick={magicLink} disabled={busy || !email}>Email me a sign-in link instead</button>
        <p className="note">Forgot your password? Use the sign-in link. New here? <Link href="/register">Create an account</Link>.</p>
      </form>
      {unconfirmed && <ConfirmEmail email={unconfirmed} initialWait={0} />}
    </>
  );
}
