"use client";

import Link from "next/link";
import { useState } from "react";
import type { ScriptInfo } from "@/content";
import Modal from "./Modal";

export default function ImportTextButton({ scripts }: { scripts: Pick<ScriptInfo, "slug" | "glyph" | "title">[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="pri" aria-haspopup="dialog" onClick={() => setOpen(true)}>Import text</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Choose a reading script">
        <div className="import-options">
          {scripts.map(script => (
            <Link key={script.slug} href={`/${script.slug}/text`}>
              <span lang="ja" aria-hidden="true">{script.glyph}</span>{script.title}
            </Link>
          ))}
        </div>
        <div className="mact"><button onClick={() => setOpen(false)}>Cancel</button></div>
      </Modal>
    </>
  );
}
