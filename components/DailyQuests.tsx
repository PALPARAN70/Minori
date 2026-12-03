"use client";

import Link from "next/link";
import { useAuth } from "./AppProvider";
import DailyReview from "./DailyReview";
import { useReadingChoice, type Choice } from "./useReadingChoice";

export default function DailyQuests({ stories }: { stories: Choice[] }) {
  const { ready, user, attempts, daily } = useAuth();
  const today = daily?.today;
  const story = useReadingChoice(stories, true);
  const completed = daily?.completed;
  return (
    <div className="stack">
      <section className="card stack" aria-labelledby="reading-quest">
        <div className="row">
          <h2 id="reading-quest">Finish one reading</h2>
          {ready && attempts && today && <span className={completed ? "quest-complete" : "meta"}>
            {completed ? "✓ Complete" : "0 of 1"}
          </span>}
        </div>
        {!ready || !attempts || !today ? <p className="note" role="status">Loading your reading goal…</p>
          : completed ? <p role="status">You finished {completed.title} today.</p>
          : story && <div className="row"><p>{story.title}</p>
            <Link className="quest-link" href={story.href}>{story.resume ? "Resume story" : "Start reading"}</Link></div>}
      </section>
      {ready && <DailyReview key={user?.id ?? "guest"} />}
    </div>
  );
}
