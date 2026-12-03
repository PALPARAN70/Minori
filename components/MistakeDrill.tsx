"use client";

import { useState } from "react";
import ReadingRound from "./ReadingRound";
import Modal from "./Modal";

const ROUND_SIZE = 5;

export default function MistakeDrill({ missed, label = "Practice my mistakes" }: {
  missed: { k: string; r: string; title: string }[];
  label?: string;
}) {
  const [start, setStart] = useState<number | null>(null);
  const close = () => setStart(null);

  return (
    <>
      <button className="pri" aria-haspopup="dialog" onClick={() => setStart(0)}>{label}</button>
      <Modal open={start !== null} onClose={close} title={label}>
        {start !== null && (
          <ReadingRound key={start} items={missed.slice(start, start + ROUND_SIZE)} onClose={close}
            onNext={start + ROUND_SIZE < missed.length ? () => setStart(start + ROUND_SIZE) : undefined} />
        )}
      </Modal>
    </>
  );
}
