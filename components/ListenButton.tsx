"use client";

import { useEffect, useState } from "react";

/** Reads the paragraph aloud with the browser's built-in Japanese voice. */
export default function ListenButton({ text }: { text: string }) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    setSupported("speechSynthesis" in window);
    return () => window.speechSynthesis?.cancel();
  }, []);
  if (!supported) return null;

  const toggle = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const voices = synth.getVoices();
    const ja = voices.find((v) => v.lang.toLowerCase().startsWith("ja"));
    if (voices.length && !ja) {
      setNote("No Japanese voice is installed on this device. Add one in your system language settings.");
      return;
    }
    setNote("");
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    if (ja) u.voice = ja;
    u.rate = 0.9;
    u.onend = u.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
  };

  return (
    <>
      <button className="listen" aria-pressed={speaking} onClick={toggle}>{speaking ? "Stop" : "Listen"}</button>
      {note && <p className="err" role="status">{note}</p>}
    </>
  );
}
