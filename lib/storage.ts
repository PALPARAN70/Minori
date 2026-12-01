import type { Script, Word } from "./types";

/**
 * Saved outsourced texts live in this browser (localStorage) for now.
 * When login is added, replace these four functions with calls to your database.
 */
export interface SavedText {
  id: string;
  script: Script;
  title: string;
  tag: string;
  words: Word[];
  createdAt: number;
  /** Where imported text came from, shown under the practice page. */
  source?: { label: string; href: string; license?: string };
}

const KEY = "minori:texts:v1";
const OLD_KEY = "mugi:texts:v1"; // pre-rename data is picked up until the first save
const read = (): SavedText[] => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY) ?? "[]"); } catch { return []; }
};
const write = (all: SavedText[]) => {
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* storage full or blocked */ }
};

export const loadTexts = () => read().sort((a, b) => b.createdAt - a.createdAt);
export const getText = (id: string) => read().find((t) => t.id === id);
export const deleteText = (id: string) => write(read().filter((t) => t.id !== id));
export function saveText(t: Omit<SavedText, "id" | "createdAt">): SavedText {
  const entry = { ...t, id: crypto.randomUUID().slice(0, 8), createdAt: Date.now() };
  write([entry, ...read()].slice(0, 50));
  return entry;
}
