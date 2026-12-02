"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SavedText } from "@/lib/storage";
import { useAuth } from "./AppProvider";
import { StoryStatus } from "./Progress";
import type { Script } from "@/lib/types";

const MAX = 500;
const NOTES: Record<Script, string> = {
  hiragana: "Shown in hiragana: kanji and katakana are converted to their kana readings.",
  katakana: "Shown in katakana: every word is converted to katakana as a drill.",
  kanji: "Shown with the original kanji: type each word’s reading.",
};

/** Trims to whole sentences under the limit. */
function clip(t: string) {
  const parts = t.replace(/\s+/g, " ").split("。").map((s, i, a) => (i < a.length - 1 ? s + "。" : s));
  let out = "";
  for (const p of parts) {
    if ((out + p).length > MAX) break;
    out += p;
  }
  return (out || t.slice(0, MAX)).trim();
}

export default function TextHub({ script }: { script: Script }) {
  const router = useRouter();
  const { store, ready, removeAttemptsFor } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [origin, setOrigin] = useState<{ tag: string; title: string; href?: string }>({ tag: "Pasted", title: "" });
  const [title, setTitle] = useState("");
  const [wiki, setWiki] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<SavedText[]>([]);

  useEffect(() => {
    if (!ready) return;
    let live = true;
    store.listTexts(script).then((t) => live && setSaved(t)).catch(() => live && setSaved([]));
    return () => { live = false; };
  }, [store, ready, script]);

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const buf = await f.arrayBuffer();
    let t = new TextDecoder("utf-8").decode(buf);
    if (t.includes("\uFFFD")) t = new TextDecoder("shift_jis").decode(buf); // Aozora Bunko files
    setText(clip(t.replace(/《[^》]*》|［＃[^］]*］|｜/g, "")));
    const name = f.name.replace(/\.[^.]+$/, "");
    setOrigin({ tag: "Uploaded", title: name });
    setTitle(name);
    setError("");
  };

  const importWiki = async () => {
    const q = wiki.trim();
    if (!q) return;
    setBusy(true);
    setError("");
    try {
      const r = await fetch(
        `https://ja.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&exintro=1&explaintext=1&redirects=1&origin=*&titles=${encodeURIComponent(q)}`,
      );
      const page = Object.values((await r.json()).query.pages)[0] as { title: string; extract?: string };
      if (!page.extract) throw new Error("missing");
      setText(clip(page.extract));
      setTitle(page.title);
      setOrigin({ tag: "Wikipedia", title: page.title, href: `https://ja.wikipedia.org/wiki/${encodeURIComponent(page.title)}` });
    } catch {
      setError("Could not import that article. Check the title and try again.");
    } finally {
      setBusy(false);
    }
  };

  const create = async () => {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, script }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      const entry = await store.saveText({ script, title: title.trim() || text.trim().slice(0, 14), tag: origin.tag,
        words: data.words,
        source: origin.href ? { label: `Wikipedia: ${origin.title}`, href: origin.href, license: "CC BY-SA 4.0" } : undefined,
      });
      router.push(`/${script}/text/${entry.id}`);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Something went wrong. Try again.");
      setBusy(false);
    }
  };

  return (
    <>
      <section className="card stack">
        <h2>Add a text</h2>
        <label className="stack">
          <span className="plabel">Title</span>
          <input className="field" value={title} maxLength={100} placeholder="Give this text a title (optional)" onChange={(e) => setTitle(e.target.value)} />
        </label>
        <textarea
          className="ta"
          lang="ja"
          value={text}
          maxLength={MAX}
          placeholder="Paste Japanese text here…"
          aria-label="Japanese text"
          onChange={(e) => setText(e.target.value)}
        />
        <div className="tools">
          <button onClick={() => fileRef.current?.click()}>Upload .txt file</button>
          <input ref={fileRef} type="file" accept=".txt,text/plain" hidden onChange={onFile} />
          <input
            className="field"
            lang="ja"
            value={wiki}
            placeholder="Wikipedia article title, e.g. 東京"
            aria-label="Wikipedia article title"
            onChange={(e) => setWiki(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && importWiki()}
          />
          <button onClick={importWiki} disabled={busy || !wiki.trim()}>Import from Wikipedia</button>
        </div>
        <p className="note">
          {text.length} / {MAX} characters. {NOTES[script]} Wikipedia text is CC BY-SA; public-domain books (Aozora Bunko) work as uploads.
        </p>
        {error && <p className="err" role="alert">{error}</p>}
        <div>
          <button className="pri big" disabled={busy || !text.trim()} onClick={create}>
            {busy ? "Working…" : "Create practice"}
          </button>
        </div>
      </section>

      <section className="sec">
        <h2>Saved texts</h2>
        {saved.length === 0 ? (
          <p className="note">Nothing saved yet. Texts you create are kept in this browser.</p>
        ) : (
          <div className="list">
            {saved.map((t) => (
              <article key={t.id} className="dcard">
                <div className="row">
                  <h2><Link href={`/${script}/text/${t.id}`}>{t.title}</Link></h2>
                  <span className="tag">{t.tag}</span>
                </div>
                <p className="pv" lang="ja">{t.words.map((w) => w.text + w.punct).join("")}</p>
                <div className="row">
                  <div className="foot">
                    <span className="meta">{t.words.length} words</span>
                    <StoryStatus textKey={`${script}:text:${t.id}`} />
                  </div>
                  <button
                    onClick={async () => {
                      if (!confirm("Delete this text?")) return;
                      try {
                        await store.deleteText(t);
                        removeAttemptsFor(`${script}:text:${t.id}`);
                        setSaved((s) => s.filter((x) => x.id !== t.id));
                      } catch {
                        setError("Could not delete that text. Try again.");
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
