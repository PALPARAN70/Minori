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
    <button type="button" className="theme-control" role="switch" aria-checked={dark} onClick={() => {
      applyTheme(dark ? "light" : "dark");
      setDark(!dark);
    }}>
      Dark mode <span className="theme-track" aria-hidden="true" />
    </button>
  );
}
