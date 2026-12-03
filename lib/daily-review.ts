import type { Attempt } from "./progress";
import type { Script } from "./types";

interface Reading { script: Script; k: string; r: string }
export interface ReviewSeed extends Reading { title: string; at: number }
export interface ReviewRound {
  id: string;
  at: number;
  day: string;
  answers: (Reading & { ok: boolean })[];
}

const key = (item: Reading) => JSON.stringify([item.script, item.k, item.r]);
const intervals = [3, 7, 14];

export function localDay(time = Date.now()) {
  const date = new Date(time);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function daysAfter(day: string, count: number) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

export function latestMisses(attempts: Attempt[]) {
  const seeds = new Map<string, ReviewSeed>();
  for (const { script, title, at, detail } of attempts) {
    for (const unit of detail ?? []) {
      if (unit.ok) continue;
      const item = { script, title, at, k: unit.k, r: unit.r };
      const id = key(item);
      if ((seeds.get(id)?.at ?? -Infinity) <= at) seeds.set(id, item);
    }
  }
  return [...seeds.values()];
}

export function reviewSchedule(seeds: ReviewSeed[], rounds: ReviewRound[]) {
  const schedule = new Map(seeds.map(seed => [key(seed), {
    ...seed, step: 0, due: daysAfter(localDay(seed.at), 1),
  }]));
  for (const round of [...rounds].sort((a, b) => a.at - b.at || a.id.localeCompare(b.id))) {
    for (const answer of round.answers) {
      const id = key(answer);
      const item = schedule.get(id);
      // A newer practice miss restarts this reading. Two open tabs cannot advance it twice.
      if (!item || round.at < item.at || round.day < item.due) continue;
      if (answer.ok && item.step === intervals.length) {
        schedule.delete(id);
      } else {
        item.due = daysAfter(round.day, answer.ok ? intervals[item.step] : 1);
        item.step = answer.ok ? item.step + 1 : 0;
      }
    }
  }
  return [...schedule.values()].sort((a, b) => a.due.localeCompare(b.due) || a.k.localeCompare(b.k));
}

// One key per round lets separate tabs save independently.
export const reviewPrefix = "minori:daily-review:v1:";
export function localReviewRounds(): ReviewRound[] {
  return Object.keys(localStorage).filter(k => k.startsWith(reviewPrefix)).flatMap(k => {
    const raw = localStorage.getItem(k);
    return raw ? [JSON.parse(raw) as ReviewRound] : [];
  });
}
