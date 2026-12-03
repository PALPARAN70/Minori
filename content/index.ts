import type { Script, Story } from "@/lib/types";
import { hiraganaStories } from "./hiragana";
import { katakanaStories } from "./katakana";
import { kanjiStories } from "./kanji";

const RANK = { Beginner: 0, Elementary: 1, Intermediate: 2 } as const;
/** Lists stories easiest first, whatever order they were written in. */
const byLevel = (stories: Story[]) => [...stories].sort((a, b) => RANK[a.level] - RANK[b.level]);

export interface ScriptInfo { slug: Script; title: string; glyph: string; blurb: string; stories: Story[] }

/** Each script has built-in stories here; outsourced text is added by the user at runtime. */
export const scripts: ScriptInfo[] = [
  { slug: "hiragana", title: "Hiragana", glyph: "あ", blurb: "Read short stories and type the romaji for each word.", stories: byLevel(hiraganaStories) },
  { slug: "katakana", title: "Katakana", glyph: "ア", blurb: "Loanwords and foreign names, in context.", stories: byLevel(katakanaStories) },
  { slug: "kanji", title: "Kanji", glyph: "漢", blurb: "Read everyday words and type their readings.", stories: byLevel(kanjiStories) },
];

export const getScript = (slug: string) => scripts.find((s) => s.slug === slug);
export const storyChoices = scripts.flatMap(c => c.stories.map(({ id, title, level }) => ({ id, title, level, script: c.slug })));
