"use client";

import { useRef, useState } from "react";
import { isCorrect, unitForReview } from "@/lib/romaji";

interface RoundProps {
  items: { k: string; r: string; title?: string }[];
  onClose: () => void;
  closeLabel?: string;
  onNext?: () => void;
}

export default function ReadingRound({ items, onClose, closeLabel = "Close", onNext }: RoundProps) {
  const [answers, setAnswers] = useState<string[]>(() => items.map(() => ""));
  const [graded, setGraded] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const submit = useRef<HTMLButtonElement>(null);
  const advance = (index: number) => (inputs.current[index + 1] ?? submit.current)?.focus();
  const results = graded ? items.map((item, i) => isCorrect(unitForReview(item.k, item.r), answers[i])) : [];

  return (
    <form className="stack" onSubmit={event => { event.preventDefault(); setGraded(true); }}>
      {graded ? (
        <p role="status"><strong>{results.filter(Boolean).length} of {items.length} correct</strong></p>
      ) : <p>Type the romaji for each item, then check your answers.</p>}
      {items.map((item, i) => (
        <div className="drill-item" key={i}>
          <label>
            <span className="drill-prompt"><span lang="ja">{item.k}</span>{item.title && <small>{item.title}</small>}</span>
            <input className="field" aria-label={`Romaji for ${item.k}${item.title ? ` from ${item.title}` : ""}`}
              ref={el => { inputs.current[i] = el; }} autoFocus={i === 0}
              value={answers[i]} readOnly={graded} spellCheck={false} autoCapitalize="none" autoComplete="off"
              enterKeyHint="next" onKeyDown={event => {
                if (!graded && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  advance(i);
                }
              }}
              onChange={event => {
                const raw = event.target.value;
                const value = raw.replace(/\s+/g, "");
                setAnswers(previous => previous.map((answer, n) => n === i ? value : answer));
                if (raw !== value) advance(i);
              }} />
          </label>
          {graded && (results[i] ? <span className="good">Correct</span> :
            <span className="err">Correct reading: <strong>{item.r}</strong></span>)}
        </div>
      ))}
      <div className="mact">
        <button type="button" onClick={onClose}>{closeLabel}</button>
        {graded ? (
          <>
            {results.includes(false) && <button type="button" onClick={() => {
              setAnswers(items.map(() => ""));
              setGraded(false);
              inputs.current[0]?.focus();
            }}>Try again</button>}
            {onNext && <button className="pri" type="button" onClick={onNext}>Next round</button>}
          </>
        ) : <button className="pri" type="submit" ref={submit}>Check answers</button>}
      </div>
    </form>
  );
}
