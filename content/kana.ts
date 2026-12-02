import { toRomaji } from "@/lib/romaji";

interface KanaGroup {
  title: string;
  rows: string[];
  note?: string;
  katakanaOnly?: boolean;
}

// Each space-separated item is one chart cell. Dashes preserve vowel columns.
export const kanaGroups: KanaGroup[] = [
  {
    title: "Basic kana",
    rows: [
      "あ い う え お", "か き く け こ", "さ し す せ そ", "た ち つ て と",
      "な に ぬ ね の", "は ひ ふ へ ほ", "ま み む め も", "や - ゆ - よ",
      "ら り る れ ろ", "わ - - - を", "ん",
    ],
  },
  {
    title: "Voiced sounds",
    rows: ["が ぎ ぐ げ ご", "ざ じ ず ぜ ぞ", "だ ぢ づ で ど", "ば び ぶ べ ぼ", "ゔ"],
  },
  { title: "Semi-voiced sounds", rows: ["ぱ ぴ ぷ ぺ ぽ"] },
  {
    title: "Contracted sounds",
    note: "Read each pair as one beat.",
    rows: Array.from("きしちにひみりぎじびぴ", base => `${base}ゃ ${base}ゅ ${base}ょ`),
  },
  {
    title: "Small kana",
    note: "Small vowels and y-sounds combine with the kana before them. Small tsu doubles the following consonant.",
    rows: ["ぁ ぃ ぅ ぇ ぉ", "ゃ - ゅ - ょ", "っ"],
  },
  {
    title: "Loanword sounds",
    katakanaOnly: true,
    rows: ["ウィ ウェ ウォ イェ", "シェ ジェ チェ", "ティ ディ トゥ ドゥ",
      "ツァ ツィ ツェ ツォ", "ファ フィ フェ フォ", "ヴァ ヴィ ヴェ ヴォ", "ー"],
    note: "The long vowel mark extends the preceding vowel, as in コーヒー (koohii).",
  },
  {
    title: "Less common forms",
    note: "Wi and we occur in historical spellings. Small ka and ke also appear in names and counters, where their reading depends on the word.",
    rows: ["ゐ ゑ", "ゎ ゕ ゖ"],
  },
];

// A few reference forms have no standalone spelling in the practice converter.
const referenceReadings: Record<string, string> = {
  ぢ: "ji", づ: "zu", ぁ: "a", ぃ: "i", ぅ: "u", ぇ: "e", ぉ: "o",
  ゃ: "ya", ゅ: "yu", ょ: "yo", っ: "small tsu", ー: "long vowel",
  イェ: "ye", ゐ: "wi", ゑ: "we", ゎ: "small wa", ゕ: "small ka", ゖ: "small ke",
};

export const chartReading = (kana: string) => referenceReadings[kana] ?? toRomaji(kana);
