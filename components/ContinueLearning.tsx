"use client";

import Link from "next/link";
import { useReadingChoice, type Choice } from "./useReadingChoice";
import { useAuth } from "./AppProvider";
import DailyReview from "./DailyReview";

export default function ContinueLearning({ stories }: { stories: Choice[] }) {
  const { attempts, ready, user } = useAuth();
  const story = useReadingChoice(stories);
  const review = ready && attempts?.some(a => a.score < a.total)
    ? <DailyReview key={user?.id ?? "guest"} compact />
    : null;
  if (!story && !review) return null;
  return (
    <section className="continue-story" aria-label="Continue learning">
      {story ? <>
        <div>
          <h2>{story.title}</h2>
          <span className="meta">{story.script[0].toUpperCase() + story.script.slice(1)}{story.tag && ` · ${story.tag}`}</span>
        </div>
        <div className="btns">
          <Link href={story.href}>{story.resume ? "Resume story" : "Continue learning"}</Link>
          {review}
        </div>
      </> : review}
    </section>
  );
}
