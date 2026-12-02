"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "./AppProvider";
import { NotConfigured } from "./AuthParts";
import Modal from "./Modal";

export default function AccountPanel() {
  const router = useRouter();
  const { user, enabled, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!enabled) return <NotConfigured />;
  if (!ready) return null;
  if (!user) return <p className="note"><Link href="/login">Sign in</Link> to manage your account.</p>;

  const close = () => { setOpen(false); setTyped(""); setError(""); };
  const remove = async () => {
    setBusy(true);
    setError("");
    const db = getSupabase();
    const { error: err } = await db.rpc("delete_my_account");
    if (err) {
      setError(`Could not delete your account: ${err.message}`);
      setBusy(false);
      return;
    }
    await db.auth.signOut();
    router.push("/");
  };

  return (
    <section className="card stack">
      <p>Signed in as <strong>{user.email}</strong>.</p>
      <div><button onClick={() => getSupabase().auth.signOut()}>Sign out</button></div>
      <h2>Delete account</h2>
      <p>This permanently deletes your account, saved texts and attempt history. It can’t be undone.</p>
      <div><button className="danger" onClick={() => setOpen(true)}>Delete my account</button></div>

      <Modal open={open} onClose={close} title="Delete your account?">
        <p>Type your email address to confirm.</p>
        <input className="field" type="email" aria-label="Your email address" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
        {error && <p className="err" role="alert">{error}</p>}
        <div className="mact">
          <button onClick={close} disabled={busy}>Cancel</button>
          <button className="danger" onClick={remove} disabled={busy || typed.trim().toLowerCase() !== (user.email ?? "").toLowerCase()}>
            {busy ? "Deleting…" : "Delete my account"}
          </button>
        </div>
      </Modal>
    </section>
  );
}
