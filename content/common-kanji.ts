import { parseStory, toRomaji } from "@/lib/romaji";
import { kanjiStories } from "./kanji";

// Each character is paired with a word learners can find in a built-in story.
const selections: { title: string; entries: [string, string, string][] }[] = [
  { title: "People and school", entries: [
    ["人", "person", "人"], ["父", "father", "父"], ["母", "mother", "母"],
    ["友", "friend", "友達"], ["学", "study", "学校"], ["校", "school", "学校"],
    ["生", "life; birth", "先生"], ["本", "book; origin", "本"], ["語", "language", "日本語"],
  ] },
  { title: "Time and numbers", entries: [
    ["日", "day; sun", "毎日"], ["朝", "morning", "朝"], ["夜", "night", "夜"],
    ["時", "time", "六時"], ["年", "year", "来年"], ["週", "week", "来週"],
    ["一", "one", "一冊"], ["二", "two", "二時間"], ["四", "four", "四人"], ["六", "six", "六時"],
  ] },
  { title: "Places and travel", entries: [
    ["家", "home", "家族"], ["駅", "station", "駅"], ["車", "vehicle", "電車"],
    ["電", "electricity", "電車"], ["町", "town", "町"], ["店", "shop", "店"],
    ["東", "east", "東京"], ["行", "go", "行きます"],
  ] },
  { title: "Weather and seasons", entries: [
    ["天", "sky", "天気"], ["気", "spirit; air", "天気"], ["雨", "rain", "雨"],
    ["春", "spring", "春"], ["夏", "summer", "夏"], ["冬", "winter", "冬"],
  ] },
];

const examples = kanjiStories.flatMap(story => parseStory(story).map(word => ({
  ...word, storyId: story.id, storyTitle: story.title,
})));

export const kanjiGroups = selections.map(group => ({
  title: group.title,
  entries: group.entries.map(([character, meaning, text]) => {
    const word = examples.find(example => example.text === text);
    if (!word) throw new Error(`Missing kanji chart example: ${text}`);
    return { character, meaning, word };
  }),
}));

export function drawKanjiRound() {
  const words = kanjiGroups.flatMap(group => group.entries.map(entry => entry.word));
  const pool = [...new Map(words.map(word => [word.text, word])).values()];
  const round = [];
  while (round.length < 5 && pool.length) {
    const [word] = pool.splice(Math.floor(Math.random() * pool.length), 1);
    round.push({ k: word.text, r: toRomaji(word.reading), explanation: `${word.reading} · ${word.meaning}` });
  }
  return round;
}
