"use client";

import { useState } from "react";
import { chartReading, kanaGroups } from "@/content/kana";
import { toKatakana } from "@/lib/romaji";
import Modal from "./Modal";

const labels = { hiragana: "Hiragana", katakana: "Katakana", both: "Hiragana & Katakana" };
type View = keyof typeof labels;
const views: View[] = ["both", "hiragana", "katakana"];

export default function KanaChart({ initialView }: { initialView: View }) {
  const [view, setView] = useState<View | null>(null);
  const close = () => setView(null);

  return (
    <>
      <button className="kana-trigger" aria-haspopup="dialog" onClick={() => setView(initialView)}>
        {labels[initialView]} chart
      </button>
      <Modal open={view !== null} onClose={close} title="Kana reference" wide>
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
            <h3>{group.title}</h3>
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
      </Modal>
    </>
  );
}
