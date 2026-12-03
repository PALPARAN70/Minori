"use client";

import { useState } from "react";
import { chartReading, drawKanaRound, kanaGroups, type KanaView } from "@/content/kana";
import { toKatakana } from "@/lib/romaji";
import Modal from "./Modal";
import ReadingRound from "./ReadingRound";

const labels = { hiragana: "Hiragana", katakana: "Katakana", both: "Hiragana & Katakana" };
const views: KanaView[] = ["both", "hiragana", "katakana"];

export default function KanaChart({ initialView, entry = "chart" }: { initialView: KanaView; entry?: "chart" | "quiz" }) {
  const [view, setView] = useState<KanaView | null>(null);
  const [quiz, setQuiz] = useState<{ group: typeof kanaGroups[number]; items: ReturnType<typeof drawKanaRound>; round: number } | null>(null);
  const startQuiz = (group: typeof kanaGroups[number]) => {
    setQuiz({ group, items: drawKanaRound(group, view ?? initialView), round: (quiz?.round ?? 0) + 1 });
  };
  const close = () => { setQuiz(null); setView(null); };

  return (
    <>
      {entry === "quiz" ? (
        <button className="pri quiz-trigger" aria-haspopup="dialog" onClick={() => {
          setView(initialView);
          startQuiz(kanaGroups[0]);
        }}>Quiz me{initialView === "both" && " · Mixed kana"}</button>
      ) : (
        <button className="kana-trigger" aria-haspopup="dialog" onClick={() => setView(initialView)}>
          {labels[initialView]} chart
        </button>
      )}
      <Modal open={view !== null} onClose={close} title={quiz ? `Kana quiz · ${quiz.group.title}` : "Kana reference"} wide={!quiz}>
        {quiz ? (
          <ReadingRound key={quiz.round} items={quiz.items} onClose={entry === "quiz" ? close : () => setQuiz(null)}
            closeLabel={entry === "quiz" ? "Back to stories" : "Back to chart"} onNext={() => startQuiz(quiz.group)} />
        ) : (
          <>
            <div className="row">
              <div className="filters" role="group" aria-label="Chart view">
                {views.map(option => (
                  <button key={option} className="chip" aria-pressed={view === option} onClick={() => setView(option)}>
                    {labels[option]}
                  </button>
                ))}
              </div>
              <button onClick={close}>Close</button>
            </div>
            {kanaGroups.filter(group => !group.katakanaOnly || view !== "hiragana").map(group => (
              <section className="kana-section" key={group.title}>
                <div className="row">
                  <h3>{group.title}</h3>
                  <button aria-label={`Quiz me on ${group.title}`} onClick={() => startQuiz(group)}>Quiz me</button>
                </div>
                {group.note && <p className="note">{group.note}</p>}
                <ul className="kana-grid" aria-label={group.title}>
                  {group.rows.map(row => (
                    <li className="kana-row" key={row}>
                      {row.split(" ").map((kana, i) => kana === "-" ? <span key={i} aria-hidden="true" /> : (
                        <span key={kana} className="kana-cell">
                          <span className="kana-forms" lang="ja">
                            {view !== "katakana" && !group.katakanaOnly && <span>{kana}</span>}
                            {view !== "hiragana" && <span>{toKatakana(kana)}</span>}
                          </span>
                          <span className="kana-reading">{chartReading(kana)}</span>
                        </span>
                      ))}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </Modal>
    </>
  );
}
