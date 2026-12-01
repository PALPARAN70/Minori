"use client";

import { useEffect, useState } from "react";
import type { SavedText } from "@/lib/storage";
import type { Script } from "@/lib/types";
import { useAuth } from "./AppProvider";
import PageHeader from "./PageHeader";
import PracticeView from "./PracticeView";

export default function CustomPractice({ script, heading, id }: { script: Script; heading: string; id: string }) {
  const { store, ready } = useAuth();
  const [text, setText] = useState<SavedText | null>();

  useEffect(() => {
    if (!ready) return;
    let live = true;
    setText(undefined);
    store.getText(id).then((t) => live && setText(t ?? null)).catch(() => live && setText(null));
    return () => { live = false; };
  }, [id, store, ready]);

  const back = `/${script}/text`;
  const backLabel = "← Outsourced text";
  if (text === undefined) return null;
  if (text === null) {
    return <PageHeader title={heading} subtitle="This text wasn’t found. Texts saved while signed out only exist in the browser that saved them." back={{ href: back, label: backLabel }} />;
  }
  return (
    <PracticeView
      script={script}
      storyKey={`${script}:text:${text.id}`}
      heading={heading}
      backHref={back}
      backLabel={backLabel}
      title={text.title}
      tag={text.tag}
      words={text.words}
      credit={text.source}
      next={{ href: back, label: "Saved Texts" }}
    />
  );
}
