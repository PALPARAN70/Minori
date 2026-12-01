"use client";

import { useState, type CSSProperties } from "react";
import type { Attempt, AttemptUnit } from "@/lib/progress";
import { useAuth } from "./AppProvider";
import Modal from "./Modal";

const when = (t: number) =>
  new Date(t).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

type Picked = { a: Attempt; n: number };

export default function AttemptHistory({ attempts }: { attempts: Attempt[] }) {
  const { store, removeAttempt } = useAuth();
  const [viewing, setViewing] = useState<Picked | null>(null);
  const [detail, setDetail] = useState<AttemptUnit[] | null | undefined>(undefined); // undefined: loading, null: not saved
  const [deleting, setDeleting] = useState<Picked | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!attempts.length) return null;
  const best = Math.max(...attempts.map((a) => a.pct));
  const rows = attempts.map((a, i) => ({ a, n: i + 1 })).reverse();

  const view = ({ a, n }: Picked) => {
    setViewing({ a, n });
    setDetail(a.detail);
    if (!a.detail) store.attemptDetail(a.id).then((d) => setDetail(d ?? null)).catch(() => setDetail(null));
  };
  const closeDelete = () => { setDeleting(null); setError(""); };
  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    setError("");
    try {
      await store.deleteAttempt(deleting.a.id);
      removeAttempt(deleting.a.id);
      setDeleting(null);
    } catch {
      setError("Could not delete this attempt. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="sec">
      <h2>Attempt history</h2>
      <div className="card hist">
        <table className="t">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">When</th>
              <th scope="col">Mode</th>
              <th scope="col">Score</th>
              <th scope="col">Result</th>
              <th scope="col"><span className="sr">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ a, n }) => (
              <tr key={a.id} className={a.pct === best ? "best" : undefined}>
                <td className="mono">{n}</td>
                <td>{when(a.at)}</td>
                <td>{a.mode === "word" ? "By Word" : "By Character"}</td>
                <td className="mono">{a.score} / {a.total}</td>
                <td>
                  <span className="mono">{a.pct}%</span>
                  <span className="bar" aria-hidden="true"><i style={{ width: `${a.pct}%` }} /></span>
                  {a.pct === best && <span className="tag">Best</span>}
                </td>
                <td className="rowact">
                  <div className="btns">
                    <button aria-label={`View attempt ${n}`} onClick={() => view({ a, n })}>View</button>
                    <button aria-label={`Delete attempt ${n}`} onClick={() => setDeleting({ a, n })}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing ? `Attempt ${viewing.n}` : ""} wide>
        {viewing && (
          <>
            <p className="note">
              {when(viewing.a.at)}, {viewing.a.mode === "word" ? "By Word" : "By Character"}, {viewing.a.score} / {viewing.a.total} correct ({viewing.a.pct}%).
              Wrong or blank boxes are red, with the right romaji below.
            </p>
            {detail === undefined ? (
              <p className="note">Loading…</p>
            ) : detail === null ? (
              <p className="note">The answers for this attempt weren’t saved.</p>
            ) : (
              <Review units={detail} />
            )}
            <div className="mact"><button className="pri" onClick={() => setViewing(null)}>Close</button></div>
          </>
        )}
      </Modal>

      <Modal open={!!deleting} onClose={closeDelete} title={deleting ? `Delete attempt ${deleting.n}?` : ""}>
        {deleting && (
          <>
            <p>This removes the {deleting.a.pct}% score from {when(deleting.a.at)}. This can’t be undone.</p>
            {error && <p className="err" role="alert">{error}</p>}
            <div className="mact">
              <button onClick={closeDelete} disabled={busy}>Cancel</button>
              <button className="danger" onClick={confirmDelete} disabled={busy}>{busy ? "Deleting…" : "Delete attempt"}</button>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
}

/** The paragraph as it was answered: green boxes were right, red were wrong or blank. */
function Review({ units }: { units: AttemptUnit[] }) {
  const groups: AttemptUnit[][] = [];
  for (const u of units) {
    const last = groups[groups.length - 1];
    if (last && last[0].w === u.w) last.push(u);
    else groups.push([u]);
  }
  return (
    <div className="para">
      {groups.map((g, gi) => {
        const punct = g[g.length - 1].p;
        return (
          <span className="g" key={gi}>
            <span className="w">
              {g.map((u, i) => (
                <span className={`c ${u.ok ? "ok" : "bad"}`} key={i}>
                  <span className="k" lang="ja">{u.k}</span>
                  <input
                    readOnly
                    tabIndex={-1}
                    value={u.a}
                    style={{ "--n": Math.max(3, u.r.length) } as CSSProperties}
                    aria-label={`Romaji for ${u.k}: ${u.ok ? "correct" : `incorrect, answer ${u.r}`}${u.a ? `, you typed ${u.a}` : ", left blank"}`}
                  />
                  <span className="fx">{u.ok ? "" : u.r}</span>
                </span>
              ))}
            </span>
            {punct && <span className="k p" lang="ja">{punct}</span>}
          </span>
        );
      })}
    </div>
  );
}
