export type Script = "hiragana" | "katakana" | "kanji";
export type Level = "Beginner" | "Elementary" | "Intermediate";

/** Built-in story. Sentences use "text/reading:meaning" tokens (see content/hiragana.ts). */
export interface Story {
  id: string;
  title: string;
  level: Level;
  translation: string;
  sentences: string[];
}

/** One practice word. `text` is what is shown; `reading` (kana) is what the romaji is computed from. */
export interface Word {
  text: string;
  reading: string;
  punct: string;
  meaning: string;
  particle?: boolean;
}
