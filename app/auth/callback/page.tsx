"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";

const safePath = (p: string | null) => (p && p.startsWith("/") && !p.startsWith("//") ? p : "/");

function Callback() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");

  useEffect(() => {
    const failed = params.get("error_description");
    if (failed) { setError(failed); return; }
    // getSession() waits for the client to exchange the ?code= from the email link.
    getSupabase().auth.getSession().then(({ data, error }) => {
      if (error || !data.session) setError(error?.message ?? "This link couldn’t sign you in here. If you opened it on another device or browser, your email may already be confirmed, so try signing in. Otherwise the link may have expired.");
      else router.replace(safePath(params.get("next")));
    });
  }, [params, router]);

  return error ? (
    <section className="card stack">
      <p className="err" role="alert">{error}</p>
      <Link className="back" href="/login">Back to sign in</Link>
    </section>
  ) : (
    <p className="note" role="status">Signing you in…</p>
  );
}

export default function CallbackPage() {
  return <Suspense fallback={null}><Callback /></Suspense>;
}
