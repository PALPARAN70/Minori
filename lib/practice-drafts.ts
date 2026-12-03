import type { Mode } from "./romaji";

export type DraftAnswers = Partial<Record<Mode, string[]>>;
export interface PracticeDraft {
  storyKey: string;
  title: string;
  tag?: string;
  mode: Mode;
  answers: DraftAnswers;
  at: number;
}

export function deviceDrafts(owner: string) {
  const prefix = `minori:draft:v1:${owner}:`;
  function read(key: string): PracticeDraft | undefined {
    try {
      const draft = JSON.parse(localStorage.getItem(prefix + key) ?? "null");
      if (draft?.storyKey === key && typeof draft.title === "string" && Number.isFinite(draft.at)
        && (draft.mode === "word" || draft.mode === "char") && draft.answers
        && Object.values(draft.answers).every(v => Array.isArray(v) && v.every(answer => typeof answer === "string"))) return draft;
    } catch { /* The device may have blocked storage. */ }
  }

  function remove(key: string) {
    try { localStorage.removeItem(prefix + key); } catch { /* Practice still works in memory. */ }
  }

  return {
    read, remove,
    save(draft: PracticeDraft) {
      if (!Object.values(draft.answers).some(values => values.some(Boolean))) return remove(draft.storyKey);
      try { localStorage.setItem(prefix + draft.storyKey, JSON.stringify(draft)); } catch { /* Keep the in-memory draft. */ }
    },
    latest() {
      let latest: PracticeDraft | undefined;
      try {
        for (const key of Object.keys(localStorage)) {
          if (!key.startsWith(prefix)) continue;
          const draft = read(key.slice(prefix.length));
          if (draft && (!latest || draft.at > latest.at)) latest = draft;
        }
      } catch { /* No saved draft is available. */ }
      return latest;
    },
  };
}
