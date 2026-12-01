import { describe, expect, it } from "vitest";
import { scripts } from "./index";
import { hasKanji, parseStory, toRomaji } from "@/lib/romaji";

const HIRAGANA = /^[\u3041-\u3096]+$/;
const KANA = /^[\u3041-\u3096\u30a1-\u30fa\u30fc]+$/;
const KATAKANA = /[\u30a1-\u30fa]/;

describe.each(scripts)("$title stories", (script) => {
  it("has at least 8 stories with unique ids, ordered easiest first", () => {
    expect(script.stories.length).toBeGreaterThanOrEqual(8);
    expect(new Set(script.stories.map((s) => s.id)).size).toBe(script.stories.length);
    const rank = script.stories.map((s) => ["Beginner", "Elementary", "Intermediate"].indexOf(s.level));
    expect(rank).toEqual([...rank].sort());
  });

  it.each(script.stories.map((s) => [s.title, s] as const))("%s is well formed", (_title, story) => {
    expect(story.sentences.length).toBeGreaterThanOrEqual(4);
    expect(story.sentences.length).toBeLessThanOrEqual(6);
    expect(story.translation.length).toBeGreaterThan(20);
    const words = parseStory(story);
    for (const w of words) {
      expect(w.text, "empty word").not.toBe("");
      expect(w.meaning, `no meaning for ${w.text}`).not.toBe("");
      expect(toRomaji(w.reading), `no romaji for ${w.text}`).toMatch(/^[a-z]+$/);
      expect(KANA.test(w.reading), `reading of ${w.text} must be kana`).toBe(true);
      if (hasKanji(w.text)) expect(w.reading, `kanji word ${w.text} needs a reading`).not.toBe(w.text);
    }
    if (script.slug === "hiragana") for (const w of words) expect(w.text, "hiragana story must be hiragana only").toMatch(HIRAGANA);
    if (script.slug === "katakana") expect(words.filter((w) => KATAKANA.test(w.text)).length).toBeGreaterThanOrEqual(3);
    if (script.slug === "kanji") expect(words.filter((w) => hasKanji(w.text)).length).toBeGreaterThanOrEqual(5);
  });
});
