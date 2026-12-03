"use client";

import { useState } from "react";
import { chartReading, drawKanaRound, kanaGroups, type KanaView } from "@/content/kana";
import { toKatakana } from "@/lib/romaji";
import Modal from "./Modal";
import ReadingRound from "./ReadingRound";
import KanjiReference from "./KanjiReference";
import { drawKanjiRound } from "@/content/common-kanji";

type ChartView = KanaView | "kanji";
type QuizGroup = typeof kanaGroups[number] | "kanji";
const labels = { hiragana: "Hiragana", katakana: "Katakana", both: "Hiragana & Katakana", kanji: "Kanji" };
const views: KanaView[] = ["both", "hiragana", "katakana"];

export default function KanaChart({ initialView, entry = "chart" }: { initialView: ChartView; entry?: "chart" | "quiz" }) {
  const [view, setView] = useState<ChartView | null>(null);
  const [quiz, setQuiz] = useState<{ group: QuizGroup; items: ReturnType<typeof drawKanaRound>; round: number } | null>(null);
  const startQuiz = (group: QuizGroup) => {
    const script = view ?? initialView;
    const items = group === "kanji" ? drawKanjiRound() : drawKanaRound(group, script === "kanji" ? "both" : script);
    setQuiz({ group, items, round: (quiz?.round ?? 0) + 1 });
  };
  const close = () => { setQuiz(null); setView(null); };

  return (
    <>
      {entry === "quiz" ? (
        <button className="pri quiz-trigger" aria-haspopup="dialog" onClick={() => {
          setView(initialView);
          startQuiz(initialView === "kanji" ? "kanji" : kanaGroups[0]);
        }}>Quiz me</button>
      ) : (
        <button className="kana-trigger" aria-haspopup="dialog" onClick={() => setView(initialView)}>
          {labels[initialView]} chart
        </button>
      )}
      <Modal open={view !== null} onClose={close} title={quiz
        ? (quiz.group === "kanji" ? "Kanji quiz" : `Kana quiz · ${quiz.group.title}`)
        : (view === "kanji" ? "Common kanji" : "Kana reference")} wide={!quiz}>
        {quiz ? (
          <ReadingRound key={quiz.round} items={quiz.items} onClose={entry === "quiz" ? close : () => setQuiz(null)}
            closeLabel={entry === "quiz" ? "Back to stories" : "Back to chart"} onNext={() => startQuiz(quiz.group)} />
        ) : (
          <>
            <div className="row">
              <div className="filters" role="group" aria-label="Chart view">
                {(initialView === "kanji" ? ["kanji" as const, ...views] : views).map(option => (
                  <button key={option} className="chip" aria-pressed={view === option} onClick={() => setView(option)}>
                    {labels[option]}
                  </button>
                ))}
              </div>
              <button onClick={close}>Close</button>
            </div>
            {view === "kanji" ? <KanjiReference onQuiz={() => startQuiz("kanji")} /> :
              kanaGroups.filter(group => !group.katakanaOnly || view !== "hiragana").map(group => (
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
