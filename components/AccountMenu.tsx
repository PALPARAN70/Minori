"use client";

import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "./AppProvider";

export default function AccountMenu() {
  const { user, ready, enabled } = useAuth();
  if (!enabled || !ready) return null;
  return (
    <>
      {user ? (
        <>
          <span className="note">{user.email}</span>
          <button onClick={() => getSupabase().auth.signOut()}>Sign out</button>
        </>
      ) : (
        <Link className="back" href="/login">Sign in</Link>
      )}
    </>
  );
}
