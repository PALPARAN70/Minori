"use client";

import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase/client";

export const callbackUrl = () => `${window.location.origin}/auth/callback`;

export function NotConfigured() {
  return <p className="note">Accounts aren’t set up on this copy of the app yet. Everything still works and is saved in this browser. See the README to connect Supabase.</p>;
}

export function SignedIn({ user }: { user: User }) {
  const router = useRouter();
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
