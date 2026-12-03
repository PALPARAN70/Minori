"use client";

import { useEffect, useState } from "react";

import { applyTheme, savedTheme } from "@/lib/theme";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const choice = document.documentElement.dataset.theme ?? savedTheme();
      setDark(choice ? choice === "dark" : system.matches);
    };
    sync();
    system.addEventListener("change", sync);
    return () => system.removeEventListener("change", sync);
  }, []);

  return (
    <button type="button" className="theme-control" role="switch" aria-label="Dark mode" aria-checked={dark}
      title={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={() => {
      applyTheme(dark ? "light" : "dark");
      setDark(!dark);
    }}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {dark ? <path d="M20.5 14.3A8.8 8.8 0 0 1 9.7 3.5a8.9 8.9 0 1 0 10.8 10.8Z" /> : <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </>}
      </svg>
    </button>
  );
}
