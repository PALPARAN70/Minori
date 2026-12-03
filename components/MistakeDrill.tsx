"use client";

import { useState } from "react";
import type { Missed } from "@/lib/review";
import ReadingRound from "./ReadingRound";
import Modal from "./Modal";

const ROUND_SIZE = 5;

export default function MistakeDrill({ missed }: { missed: Missed[] }) {
  const [start, setStart] = useState<number | null>(null);
  const close = () => setStart(null);

  return (
    <>
      <button className="pri" aria-haspopup="dialog" onClick={() => setStart(0)}>Practice my mistakes</button>
      <Modal open={start !== null} onClose={close} title="Practice my mistakes">
        {start !== null && (
          <ReadingRound key={start} items={missed.slice(start, start + ROUND_SIZE)} onClose={close}
            onNext={start + ROUND_SIZE < missed.length ? () => setStart(start + ROUND_SIZE) : undefined} />
        )}
      </Modal>
    </>
  );
}
