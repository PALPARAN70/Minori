"use client";

import type React from "react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "./PageHeader";
import { isCorrect, unitsOf, type Mode, type Unit } from "@/lib/romaji";
import type { Script, Word } from "@/lib/types";
import type { AttemptUnit } from "@/lib/progress";
import type { DraftAnswers } from "@/lib/practice-drafts";
import AttemptHistory from "./AttemptHistory";
import ListenButton from "./ListenButton";
import MistakeDrill from "./MistakeDrill";
import { useAuth } from "./AppProvider";

export interface PracticeProps {
  script: Script;
  storyKey: string;
  heading: string;
  backHref: string;
  backLabel: string;
  title: string;
  tag?: string;
  translation?: string;
  words: Word[];
  next?: { href: string; label: string };
  credit?: { label: string; href: string; license?: string };
}

const scrollBehavior = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

export default function PracticeView(p: PracticeProps) {
  const { user } = useAuth();
  return <PracticeSession key={`${user?.id ?? "guest"}:${p.storyKey}`} {...p} />;
}

function PracticeSession(p: PracticeProps) {
  const drafts = useRef<DraftAnswers>({});
  const [mode, setMode] = useState<Mode>("word");
  const [attempt, setAttempt] = useState(0);
  const { attempts, store, ready } = useAuth();
  const { storyKey, title, tag, words } = p;
  useEffect(() => {
    if (!ready) return;
    const saved = store.drafts.read(storyKey);
    if (!saved) return;
    const restored: DraftAnswers = {};
    for (const m of ["word", "char"] as const) {
      const values = saved.answers[m];
      if (values && values.length === words.reduce((n, w) => n + unitsOf(w, m).length, 0)) restored[m] = values;
    }
    if (!Object.keys(restored).length) { store.drafts.remove(storyKey); return; }
    drafts.current = restored;
    setMode(saved.mode);
    setAttempt(n => n + 1);
  }, [ready, store, storyKey, words]);
  function persist(active: Mode) {
    store.drafts.save({ storyKey, title, tag, mode: active, answers: drafts.current, at: Date.now() });
  }
  const history = useMemo(
    () => (attempts ?? []).filter((a) => a.textKey === p.storyKey).sort((a, b) => a.at - b.at),
    [attempts, p.storyKey],
  );

  return (
    <>
      <PageHeader title={p.heading} subtitle="Type the romaji under each word." back={{ href: p.backHref, label: p.backLabel }}>
        <div className="seg" role="group" aria-label="Input mode">
          {(["word", "char"] as const).map((m) => (
            <button key={m} disabled={!ready} aria-pressed={mode === m} onClick={() => {
              if (m === mode) return;
              if (Object.keys(drafts.current).length) persist(m);
              setMode(m);
            }}>
              {m === "word" ? "By Word" : "By Character"}
            </button>
          ))}
        </div>
      </PageHeader>
      <Sheet
        key={`${p.storyKey}-${mode}-${attempt}`}
        {...p}
        mode={mode}
        drafts={drafts}
        persist={() => persist(mode)}
        onRetry={() => setAttempt((a) => a + 1)}
      />
      <AttemptHistory attempts={history} />
    </>
  );
}

function Sheet({ script, storyKey, title, tag, translation, words, next, credit, mode, drafts, persist, onRetry }: PracticeProps & {
  mode: Mode; drafts: React.RefObject<DraftAnswers>; persist: () => void; onRetry: () => void;
}) {
  const router = useRouter();
  const { store, addAttempt, ready } = useAuth();
  const [saveFailed, setSaveFailed] = useState(false);
  const { layout, flat } = useMemo(() => {
    const flat: Unit[] = [];
    const layout = words.map((w) => ({ w, idx: unitsOf(w, mode).map((u) => flat.push(u) - 1) }));
    return { layout, flat };
  }, [words, mode]);

  const [vals, setVals] = useState<string[]>(() => drafts.current[mode] ?? flat.map(() => ""));
  const [done, setDone] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [showEn, setShowEn] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const submitRef = useRef<HTMLButtonElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready) return;
    if (Object.keys(drafts.current).length || window.matchMedia("(pointer: fine)").matches) {
      const firstEmpty = refs.current.find(input => input && !input.value);
      (firstEmpty ?? submitRef.current)?.focus({ preventScroll: !Object.keys(drafts.current).length });
    }
  }, [ready, drafts]);
  useEffect(() => {
    if (done) bannerRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
  }, [done]);

  const advance = (i: number) => (refs.current[i + 1] ?? submitRef.current)?.focus();
  const correct = done ? flat.map((u, i) => isCorrect(u, vals[i])) : [];
  const score = correct.filter(Boolean).length;
  const missed = done ? flat.flatMap((u, i) => correct[i] ? [] : [{ k: u.kana, r: u.romaji, title }]) : [];

  const submit = () => {
    const detail: AttemptUnit[] = layout.flatMap(({ w, idx }, wi) =>
      idx.map((i, n) => ({
        k: flat[i].kana, r: flat[i].romaji, a: vals[i], ok: isCorrect(flat[i], vals[i]), w: wi,
        ...(n === idx.length - 1 && w.punct ? { p: w.punct } : {}),
      })),
    );
    const right = detail.filter((u) => u.ok).length;
    setDone(true);
    const submitted = store.drafts.read(storyKey);
    drafts.current = {};
    store
      .recordAttempt({ script, textKey: storyKey, title, mode, score: right, total: flat.length, detail })
      .then(a => {
        if (submitted && store.drafts.read(storyKey)?.at === submitted.at) store.drafts.remove(storyKey);
        addAttempt(a);
      })
      .catch(() => setSaveFailed(true));
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, i: number) => {
    if (done) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      advance(i);
    } else if (e.key === "Backspace" && !vals[i] && i > 0) {
      e.preventDefault();
      refs.current[i - 1]?.focus();
    }
  };
  const onChange = (e: React.ChangeEvent<HTMLInputElement>, i: number) => {
    const raw = e.target.value;
    const clean = raw.replace(/\s+/g, "");
    const updated = vals.map((v, j) => j === i ? clean : v);
    drafts.current[mode] = updated;
    persist();
    setVals(updated);
    if (clean !== raw) advance(i); // soft keyboards that insert a space
  };
  const onWordClick = (e: React.MouseEvent, wi: number) => {
    if (!done) return;
    const t = e.target as HTMLElement;
    if (t.tagName !== "INPUT" && t.closest(".c")) return; // label clicks re-fire on the input
    setOpen((o) => (o === wi ? null : wi));
  };

  return (
    <>
      {done && (
        <div className="banner" ref={bannerRef}>
          <span className="score" role="status">
            Score: {score} / {flat.length} {mode === "word" ? "words" : "characters"} correct ({Math.round((score / flat.length) * 100)}%)
          </span>
          <div className="btns">
            {missed.length > 0 && <MistakeDrill missed={missed} label={missed.length === 1 ? "Practice this mistake" : `Practice these ${missed.length} mistakes`} />}
            <button onClick={onRetry}>Try Again</button>
            {next && <button className={missed.length ? undefined : "pri"} onClick={() => router.push(next.href)}>{next.label}</button>}
          </div>
        </div>
      )}

      {done && saveFailed && <p className="err" role="alert">Your score could not be saved. Check your connection and try again.</p>}

      <main className="card">
        <div className="head">
          <h2>{title}</h2>
          {tag && <span className="tag">{tag}</span>}
          <ListenButton text={words.map((w) => w.text + w.punct).join("")} />
        </div>

        <div className={`para${done ? " done" : ""}${showEn ? " glossed" : ""}`}>
          {layout.map(({ w, idx }, wi) => (
            <span className="g" key={wi}>
              <span className="wg">
              {showEn && w.meaning && <span className="gl">{w.meaning}</span>}
              <span className={`w${open === wi ? " open" : ""}`} data-m={w.meaning} onClick={(e) => onWordClick(e, wi)}>
                {idx.map((i) => (
                  <label className={`c${done ? (correct[i] ? " ok" : " bad") : ""}`} key={i}>
                    <span className="k" lang="ja">{flat[i].kana}</span>
                    <input
                      ref={(el) => { refs.current[i] = el; }}
                      value={vals[i]}
                      disabled={!ready}
                      readOnly={done}
                      onChange={(e) => onChange(e, i)}
                      onKeyDown={(e) => onKeyDown(e, i)}
                      style={{ "--n": Math.max(3, flat[i].romaji.length) } as CSSProperties}
                      autoComplete="off"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      enterKeyHint="next"
                      aria-label={done ? `Romaji for ${flat[i].kana}: ${correct[i] ? "correct" : `incorrect, answer ${flat[i].romaji}`}` : `Romaji for ${flat[i].kana}`}
                    />
                    <span className="fx">{done && !correct[i] ? flat[i].romaji : ""}</span>
                  </label>
                ))}
                {done && w.meaning && <span className="sr">{w.meaning}</span>}
              </span>
              </span>
              {w.punct && <span className="k p" lang="ja">{w.punct}</span>}
            </span>
          ))}
        </div>

        {translation && (
          <div className="tr">
            <button aria-expanded={showEn} onClick={() => setShowEn((s) => !s)}>
              {showEn ? "Hide English Translation" : "Show English Translation"}
            </button>
            {showEn && <p className="en">{translation}</p>}
          </div>
        )}

        {!done && (
          <div className="act">
            <button ref={submitRef} disabled={!ready} className="pri big" onClick={submit}>Submit Paragraph</button>
          </div>
        )}
        <p className="tip">Press Space or Enter to jump to the next box. Type long vowels as written (きょう → kyou).</p>
        {credit && (
          <p className="note">
            Source: <a href={credit.href} target="_blank" rel="noreferrer noopener">{credit.label}</a>
            {credit.license ? `, licensed ${credit.license}` : ""}.
          </p>
        )}
      </main>
    </>
  );
}
