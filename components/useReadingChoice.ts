"use client";

import { useEffect, useState } from "react";
import type { Attempt } from "@/lib/progress";
import type { PracticeDraft } from "@/lib/practice-drafts";
import type { Level, Script } from "@/lib/types";
import { useAuth } from "./AppProvider";

export interface Choice { id: string; title: string; level: Level; script: Script }
const key = (story: Choice) => `${story.script}:${story.id}`;

export function nextStory(stories: Choice[], attempts: Attempt[]): Choice | undefined {
  if (!attempts.length) return;
  const latest = attempts.reduce((last, a) => a.at >= last.at ? a : last);
  const done = new Set(attempts.map(a => a.textKey));
  const index = stories.findIndex(s => key(s) === latest.textKey);
  const ordered = [...stories.slice(index + 1), ...stories.slice(0, index + 1)].filter(s => !done.has(key(s)));
  return ordered.find(s => s.script === latest.script && s.level === stories[index]?.level)
    ?? ordered.find(s => s.script === latest.script)
    ?? ordered[0];
}

export function useReadingChoice(stories: Choice[], suggestFirst = false) {
  const { ready, store, attempts } = useAuth();
  const [saved, setSaved] = useState<{ owner: typeof store; draft?: PracticeDraft }>();
  useEffect(() => {
    if (!ready) return;
    const refresh = () => setSaved({ owner: store, draft: store.drafts.latest() });
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => { window.removeEventListener("storage", refresh); window.removeEventListener("pageshow", refresh); };
  }, [ready, store, attempts]);
  const draft = saved?.owner === store ? saved.draft : undefined;
  if (draft) {
    const parts = draft.storyKey.split(":");
    return { title: draft.title, tag: draft.tag, script: parts[0], href: "/" + parts.map(encodeURIComponent).join("/"), resume: true };
  }
  const story = nextStory(stories, attempts ?? []) ?? (suggestFirst ? stories[0] : undefined);
  if (story) return { title: story.title, tag: story.level, script: story.script, href: `/${story.script}/${story.id}`, resume: false };
}
