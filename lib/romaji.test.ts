import { describe, expect, it } from "vitest";
import { chunks, isCorrect, parseStory, toRomaji, unitsOf } from "./romaji";
import type { Story, Word } from "./types";

const word = (text: string, reading = text, extra: Partial<Word> = {}): Word => ({ text, reading, punct: "", meaning: "", ...extra });

describe("toRomaji", () => {
  it.each([
    ["きっさてん", "kissaten"], ["よっつ", "yottsu"], ["ごひゃくえん", "gohyakuen"], ["しゅうまつ", "shuumatsu"],
    ["おちゃ", "ocha"], ["こんにちは", "konnichiha"], ["コーヒー", "koohii"], ["ウェイター", "weitaa"],
    ["ミュージアム", "myuujiamu"], ["カフェ", "kafe"], ["ベッド", "beddo"], ["サッカー", "sakkaa"],
    ["チェック", "chekku"], ["ティー", "tii"], ["スタッフ", "sutaffu"],
    ["はなぢ", "hanaji"], ["つづく", "tsuzuku"], ["ヂ", "ji"], ["ヅ", "zu"],
  ])("%s -> %s", (kana, romaji) => expect(toRomaji(kana)).toBe(romaji));
});

describe("chunks", () => {
  it("joins っ, small kana and ー to the right unit", () => {
    expect(chunks("きっさてん")).toEqual(["き", "っさ", "て", "ん"]);
    expect(chunks("ミュージアム")).toEqual(["ミュー", "ジ", "ア", "ム"]);
    expect(chunks("ベッド")).toEqual(["ベ", "ッド"]);
  });
});

describe("isCorrect", () => {
  const check = (w: Word, input: string) => isCorrect(unitsOf(w, "word")[0], input);
  it("accepts common romaji variants", () => {
    expect(check(word("しゅうまつ"), "syuumatu")).toBe(true);
    expect(check(word("ちち"), "titi")).toBe(true);
    expect(check(word("ふく"), "huku")).toBe(true);
    expect(check(word("つくえ"), "tukue")).toBe(true);
    expect(check(word("じかん"), "zikan")).toBe(true);
  });
  it("ignores case, spaces and macrons", () => {
    expect(check(word("きっさてん"), " KISSATEN ")).toBe(true);
    expect(check(word("コーヒー"), "kōhī")).toBe(true);
  });
  it("rejects wrong answers and blanks", () => {
    expect(check(word("きっさてん"), "kisaten")).toBe(false);
    expect(check(word("おちゃ"), "")).toBe(false);
  });
  it("handles the particles は を へ", () => {
    for (const [p, ok, alt] of [["は", "wa", "ha"], ["を", "o", "wo"], ["へ", "e", "he"]]) {
      const w = word(p, p, { particle: true });
      expect(check(w, ok)).toBe(true);
      expect(check(w, alt)).toBe(true);
    }
    expect(check(word("は"), "wa")).toBe(false); // not flagged as a particle
  });
});

describe("unitsOf", () => {
  it("splits kana words by character but keeps kanji words whole", () => {
    expect(unitsOf(word("がくせい"), "char").map((u) => u.romaji)).toEqual(["ga", "ku", "se", "i"]);
    expect(unitsOf(word("学生", "がくせい"), "char")).toHaveLength(1);
    expect(unitsOf(word("学生", "がくせい"), "word")[0].romaji).toBe("gakusei");
  });
});

describe("parseStory", () => {
  const story: Story = {
    id: "t", title: "T", level: "Beginner", translation: "",
    sentences: ["私/わたし:I は 起きます/おきます。:wake_up", "ごはん:rice を"],
  };
  it("reads text, reading, meaning, punctuation and particles", () => {
    const w = parseStory(story);
    expect(w).toHaveLength(5);
    expect(w[0]).toMatchObject({ text: "私", reading: "わたし", meaning: "I", particle: false });
    expect(w[1]).toMatchObject({ text: "は", meaning: "topic marker", particle: true });
    expect(w[2]).toMatchObject({ text: "起きます", reading: "おきます", punct: "。", meaning: "wake up" });
    expect(w[4]).toMatchObject({ text: "を", particle: true });
  });
});
