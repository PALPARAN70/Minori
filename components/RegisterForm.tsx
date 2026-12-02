"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "./AppProvider";
import { callbackUrl, NotConfigured, SignedIn } from "./AuthParts";
import ConfirmEmail from "./ConfirmEmail";

export default function RegisterForm() {
  const router = useRouter();
  const { user, enabled, ready } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (!enabled) return <NotConfigured />;
  if (!ready) return null;
  if (user) return <SignedIn user={user} />;
  if (sentTo) return <ConfirmEmail email={sentTo} />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("The passwords don’t match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { data, error: err } = await getSupabase().auth.signUp({ email, password, options: { emailRedirectTo: callbackUrl() } });
      if (err) throw err;
      if (data.session) router.push("/"); // email confirmation is switched off in Supabase
      else if (data.user?.identities?.length === 0) setError("An account with this email may already exist. Try signing in instead.");
      else setSentTo(email);
    } catch (e2) {
      setError(e2 instanceof Error ? e2.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card stack" onSubmit={submit}>
      <label className="stack">
        <span className="plabel">Email</span>
        <input className="field" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="stack">
        <span className="plabel">Password</span>
        <input className="field" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <label className="stack">
        <span className="plabel">Confirm password</span>
        <input className="field" type="password" required minLength={8} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </label>
      {error && <p className="err" role="alert">{error}</p>}
      <div>
        <button className="pri big" type="submit" disabled={busy || !email || !password || !confirm}>Create account</button>
      </div>
      <p className="note">At least 8 characters. We’ll email you a link to confirm your address. Already have an account? <Link href="/login">Sign in</Link>.</p>
    </form>
  );
}
