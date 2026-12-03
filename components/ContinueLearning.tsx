"use client";

import Link from "next/link";
import type { Level, Script } from "@/lib/types";
import type { Attempt } from "@/lib/progress";
import { useAuth } from "./AppProvider";
import DailyReview from "./DailyReview";

interface Choice { id: string; title: string; level: Level; script: Script }
const key = (story: Choice) => `${story.script}:${story.id}`;

export function nextStory(stories: Choice[], attempts: Attempt[]): Choice | undefined {
  if (!attempts.length) return;
  const latest = attempts.reduce((last, a) => a.at >= last.at ? a : last);
  const done = new Set(attempts.map(a => a.textKey));
  const index = stories.findIndex(s => key(s) === latest.textKey);
  const ordered = [...stories.slice(index + 1), ...stories.slice(0, index + 1)].filter(s => !done.has(key(s)));
  return ordered.find(s => s.script === latest.script && s.level === stories[index]?.level)
    ?? ordered.find(s => s.script === latest.script)
    ?? ordered[0];
}

export default function ContinueLearning({ stories }: { stories: Choice[] }) {
  const { attempts, ready, store, user } = useAuth();
  const story = nextStory(stories, attempts ?? []);
  const review = ready && attempts?.some(a => a.score < a.total)
    ? <DailyReview key={user?.id ?? "guest"} store={store} attempts={attempts} compact />
    : null;
  if (!story && !review) return null;
  return (
    <section className="continue-story" aria-label="Continue learning">
      {story ? <>
        <div>
          <h2>{story.title}</h2>
          <span className="meta">{story.script[0].toUpperCase() + story.script.slice(1)} · {story.level}</span>
        </div>
        <div className="btns">
          <Link href={`/${story.script}/${story.id}`}>Continue learning</Link>
          {review}
        </div>
      </> : review}
    </section>
  );
}
