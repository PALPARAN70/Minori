import path from "node:path";
import * as kuromoji from "kuromoji";
import { PARTICLES, toHiragana, toKatakana } from "./romaji";
import type { Script, Word } from "./types";

type Tok = kuromoji.Tokenizer<kuromoji.IpadicFeatures>;

const POS: Record<string, string> = {
  名詞: "noun", 動詞: "verb", 形容詞: "adjective", 副詞: "adverb", 助詞: "particle", 助動詞: "auxiliary",
  接続詞: "conjunction", 連体詞: "adnominal", 感動詞: "interjection", 接頭詞: "prefix", フィラー: "filler",
};
const OPENERS = /^[「『（(［\[【“‘]+$/;
const KANA = /^[\u3041-\u3096\u30a1-\u30fa\u30fc]+$/;

let tokenizer: Promise<Tok> | undefined;

function load(): Promise<Tok> {
  tokenizer ??= new Promise<Tok>((resolve, reject) => {
    kuromoji
      .builder({ dicPath: path.join(process.cwd(), "node_modules/kuromoji/dict") })
      .build((err, t) => (err ? reject(err) : resolve(t)));
  });
  tokenizer.catch(() => { tokenizer = undefined; });
  return tokenizer;
}

/**
 * Splits free text into practice words with readings. Verb/adjective endings (ます, た, て, ...) are merged
 * into the word they belong to. hiragana/katakana: every word is shown in that script; kanji: original text kept.
 */
export async function analyze(text: string, script: Script): Promise<Word[]> {
  const t = await load();
  const raw: { surface: string; reading: string; pos: string; punct: string }[] = [];
  let lastPos = "";
  for (const tok of t.tokenize(text)) {
    const s = tok.surface_form;
    if (!s.trim()) continue;
    let reading = tok.reading && tok.reading !== "*" ? toHiragana(tok.reading) : KANA.test(s) ? toHiragana(s) : "";
    const last = raw[raw.length - 1];
    if (tok.pos === "記号" || !reading) {
      if (last && !OPENERS.test(s)) last.punct += s;
      continue;
    }
    if (s === "こんにちは" || s === "こんばんは") reading = reading.slice(0, -1) + "わ";
    const inflecting = ["動詞", "形容詞", "助動詞"].includes(lastPos);
    const attaches =
      tok.pos === "助動詞" || (tok.pos === "助詞" && tok.pos_detail_1 === "接続助詞") || (tok.pos === "動詞" && tok.pos_detail_1 === "非自立");
    if (last && !last.punct && inflecting && attaches) {
      last.surface += s;
      last.reading += reading;
      if (tok.pos !== "助詞") lastPos = tok.pos;
    } else {
      raw.push({ surface: s, reading, pos: tok.pos, punct: "" });
      lastPos = tok.pos;
    }
  }
  return raw.map((r) => {
    const display = script === "hiragana" ? r.reading : script === "katakana" ? toKatakana(r.reading) : r.surface;
    const alt = script === "kanji" ? r.reading : r.surface;
    return {
      text: display,
      reading: r.reading,
      punct: r.punct,
      particle: r.pos === "助詞" && ["は", "を", "へ"].includes(r.reading),
      meaning: [alt !== display ? alt : "", r.pos === "助詞" ? PARTICLES[r.surface] ?? "particle" : POS[r.pos] ?? ""]
        .filter(Boolean)
        .join(" · "),
    };
  });
}
