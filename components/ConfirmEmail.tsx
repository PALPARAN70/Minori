"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { callbackUrl } from "./AuthParts";

const COOLDOWN = 60;

/** The email-confirmation step: tells the person to open the link we emailed, and can send it again. */
export default function ConfirmEmail({ email, initialWait = COOLDOWN }: { email: string; initialWait?: number }) {
  const [wait, setWait] = useState(initialWait);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const resend = async () => {
    setBusy(true);
    setMsg(null);
    const { error } = await getSupabase().auth.resend({ type: "signup", email, options: { emailRedirectTo: callbackUrl() } });
    setBusy(false);
    if (error) setMsg({ ok: false, text: error.message });
    else {
      setMsg({ ok: true, text: "We sent another email." });
      setWait(COOLDOWN);
    }
  };

  return (
    <section className="card stack">
      <h2>Check your email</h2>
      <p>We sent a confirmation link to <strong>{email}</strong>. Open it in this browser to finish. It can take a minute, and it may land in spam.</p>
      {msg && <p className={msg.ok ? "good" : "err"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
      <div className="btns">
        <button onClick={resend} disabled={busy || wait > 0}>{wait > 0 ? `Resend email (${wait}s)` : "Resend email"}</button>
        <Link className="back" href="/login">Back to sign in</Link>
      </div>
    </section>
  );
}
