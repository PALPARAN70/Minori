"use client";

import { useEffect, useState } from "react";
import { localCounts, migrateLocal } from "@/lib/migrate";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "./AppProvider";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Offers to move guest-mode data into the account after the first sign-in. */
export default function MigrateBanner() {
  const { user, enabled, refreshAttempts } = useAuth();
  const [counts, setCounts] = useState({ texts: 0, attempts: 0 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [hidden, setHidden] = useState(false);

  useEffect(() => { setCounts(user ? localCounts() : { texts: 0, attempts: 0 }); }, [user]);
  if (!enabled || !user || hidden || counts.texts + counts.attempts === 0) return null;

  const run = async () => {
    setBusy(true);
    setError("");
    try {
      await migrateLocal(getSupabase());
      setCounts({ texts: 0, attempts: 0 });
      await refreshAttempts();
    } catch {
      setError("Import failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="banner" role="status">
      <span>
        This browser has {plural(counts.texts, "saved text", "saved texts")} and {plural(counts.attempts, "attempt", "attempts")} from before you signed in. Import them into your account?
      </span>
      <div className="btns">
        <button onClick={() => setHidden(true)}>Not now</button>
        <button className="pri" onClick={run} disabled={busy}>{busy ? "Importing…" : "Import"}</button>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  );
}
