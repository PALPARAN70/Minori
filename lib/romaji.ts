import type { Story, Word } from "./types";

export type Mode = "word" | "char";
export interface Unit { kana: string; romaji: string; alt: string[] }

export const PARTICLES: Record<string, string> = {
  は: "topic marker", を: "object marker", に: "to / at / in", で: "at / by", と: "and / with",
  の: "of (possessive)", が: "subject marker", も: "also / too", へ: "toward / to", か: "question marker",
};
const PARTICLE_ROMAJI: Record<string, string> = { は: "wa", を: "o", へ: "e" };
const PARTICLE_ALT: Record<string, string[]> = { は: ["ha"], を: ["wo"], へ: ["he"] };
const SMALL_Y: Record<string, string> = { ゃ: "a", ゅ: "u", ょ: "o" };
const SMALL_V: Record<string, string> = { ぁ: "a", ぃ: "i", ぅ: "u", ぇ: "e", ぉ: "o" };

const TABLE: Record<string, string> = Object.fromEntries(
  ("あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto " +
    "なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo " +
    "らra りri るru れre ろro わwa をo んn がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo " +
    "だda ぢji づzu でde どdo ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo ゔvu")
    .split(" ")
    .map((e) => [e[0], e.slice(1)]),
);

export const toHiragana = (s: string) =>
  s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
export const toKatakana = (s: string) =>
  s.replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
export const hasKanji = (s: string) => /[\u4e00-\u9fff々〆]/.test(s);

/** Hiragana or katakana -> Hepburn-style romaji (long vowels doubled: コーヒー -> koohii). */
export function toRomaji(input: string): string {
  const kana = toHiragana(input);
  let out = "";
  let double = false;
  for (let i = 0; i < kana.length; i++) {
    const c = kana[i];
    if (c === "っ") { double = true; continue; }
    if (c === "ー") { out += out.match(/([aiueo])[^aiueo]*$/)?.[1] ?? ""; continue; }
    let r = TABLE[c] || c;
    const n = kana[i + 1];
    if (SMALL_Y[n]) {
      r = (/(sh|ch|j)i$/.test(r) ? r.slice(0, -1) : r.slice(0, -1) + "y") + SMALL_Y[n];
      i++;
    } else if (SMALL_V[n]) {
      r = (r === "u" ? "w" : r.slice(0, -1)) + SMALL_V[n]; // ファ -> fa, ティ -> ti, ウィ -> wi
      i++;
    }
    if (double) { r = (r[0] === "c" ? "t" : r[0]) + r; double = false; }
    out += r;
  }
  return out;
}

const isSmall = (c: string) => /[ゃゅょぁぃぅぇぉャュョァィゥェォ]/.test(c);

/** Typing units for a kana word: っ/ッ joins the next kana; small kana and ー join the previous one. */
export function chunks(word: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < word.length; ) {
    let j = i + 1;
    if (word[i] === "っ" || word[i] === "ッ") j++;
    while (j < word.length && (isSmall(word[j]) || word[j] === "ー")) j++;
    out.push(word.slice(i, j));
    i = j;
  }
  return out;
}

/** Collapses accepted variants (si/shi, ti/chi, tu/tsu, hu/fu, macrons, ...) to one spelling. */
export const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/([aiueo])\u0304/g, "$1$1").replace(/[^a-z]/g, "")
    .replace(/sy/g, "sh").replace(/[tc]y/g, "ch").replace(/[zj]y/g, "j")
    .replace(/si/g, "shi").replace(/ti/g, "chi").replace(/tu/g, "tsu")
    .replace(/hu/g, "fu").replace(/zi/g, "ji").replace(/nn$/, "n");

export function parseStory(story: Story): Word[] {
  return story.sentences.flatMap((sentence) =>
    sentence.split(" ").map((token) => {
      const [raw, meaning = ""] = token.split(":");
      const punct = raw.match(/[、。]$/)?.[0] ?? "";
      const [text, reading = text] = raw.replace(/[、。]$/, "").split("/");
      return {
        text,
        reading,
        punct,
        meaning: (meaning || PARTICLES[text] || "").replace(/_/g, " "),
        particle: text === reading && !!PARTICLE_ROMAJI[text],
      };
    }),
  );
}

export function unitsOf(w: Word, mode: Mode): Unit[] {
  const hira = toHiragana(w.text);
  if (w.particle && PARTICLE_ROMAJI[hira]) return [{ kana: w.text, romaji: PARTICLE_ROMAJI[hira], alt: PARTICLE_ALT[hira] }];
  if (mode === "word" || hasKanji(w.text)) return [{ kana: w.text, romaji: toRomaji(w.reading), alt: [] }];
  return chunks(w.text).map((c) => ({ kana: c, romaji: toRomaji(c), alt: [] }));
}

export const isCorrect = (u: Unit, input: string) =>
  [u.romaji, ...u.alt].some((r) => normalize(r) === normalize(input));

/** Saved answers keep the expected reading, including the pronunciation of particles. */
export function unitForReview(kana: string, romaji: string): Unit {
  const hira = toHiragana(kana);
  const alt = PARTICLE_ROMAJI[hira] === romaji ? PARTICLE_ALT[hira] : [];
  return { kana, romaji, alt };
}

export const previewOf = (s: Story) =>
  parseStory({ ...s, sentences: [s.sentences[0]] }).map((w) => w.text + w.punct).join("");
export const countWords = (s: Story) => parseStory(s).length;
