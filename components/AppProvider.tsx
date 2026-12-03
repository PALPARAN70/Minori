"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import type { Attempt } from "@/lib/progress";
import { localStore, supabaseStore, withDeviceDrafts } from "@/lib/store";
import { getSupabase } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/env";
import useDailyProgress from "./useDailyProgress";

interface AppState {
  daily: ReturnType<typeof useDailyProgress> | null;
  user: User | null;
  /** False until we know whether someone is signed in. */
  ready: boolean;
  /** False when Supabase env vars are missing (guest-only mode). */
  enabled: boolean;
  store: ReturnType<typeof withDeviceDrafts>;
  /** Every attempt of the current user (or guest); null while loading. */
  attempts: Attempt[] | null;
  addAttempt: (a: Attempt) => void;
  removeAttemptsFor: (textKey: string) => void;
  removeAttempt: (id: string) => void;
  refreshAttempts: () => Promise<void>;
}

const noop = () => {};
const guestStore = withDeviceDrafts(localStore, "guest");
const Ctx = createContext<AppState>({
  daily: null, user: null, ready: false, enabled: false, store: guestStore, attempts: null,
  addAttempt: noop, removeAttemptsFor: noop, removeAttempt: noop, refreshAttempts: async () => {},
});
export const useAuth = () => useContext(Ctx);

export default function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(!supabaseConfigured);
  const [loadedAttempts, setAttempts] = useState<Attempt[] | null>(null);
  const [attemptOwner, setAttemptOwner] = useState<string | null>(null);

  useEffect(() => {
    if (!supabaseConfigured) return;
    const db = getSupabase();
    db.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    const { data } = db.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  const uid = user?.id ?? null;
  const store = useMemo(() => (uid ? withDeviceDrafts(supabaseStore(getSupabase()), uid) : guestStore), [uid]);
  const attempts = ready && attemptOwner === uid ? loadedAttempts : null;
  const daily = useDailyProgress(store, attempts);

  useEffect(() => {
    if (!ready) return;
    let live = true;
    setAttempts(null);
    setAttemptOwner(uid);
    store.listAttempts().then((a) => live && setAttempts(a)).catch(() => live && setAttempts([]));
    return () => { live = false; };
  }, [store, ready, uid]);

  const addAttempt = useCallback((a: Attempt) => setAttempts((p) => [...(p ?? []), a]), []);
  const removeAttemptsFor = useCallback((key: string) => setAttempts((p) => p && p.filter((a) => a.textKey !== key)), []);
  const removeAttempt = useCallback((id: string) => setAttempts((p) => p && p.filter((a) => a.id !== id)), []);
  const refreshAttempts = useCallback(() => store.listAttempts().then(setAttempts).catch(() => {}), [store]);

  const value = useMemo(
    () => ({ user, ready, enabled: supabaseConfigured, store, attempts, daily, addAttempt, removeAttemptsFor, removeAttempt, refreshAttempts }),
    [user, ready, store, attempts, daily, addAttempt, removeAttemptsFor, removeAttempt, refreshAttempts],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
