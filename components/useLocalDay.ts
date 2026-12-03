"use client";

import { useEffect, useState } from "react";
import { localDay } from "@/lib/daily-review";

export default function useLocalDay() {
  const [today, setToday] = useState("");
  useEffect(() => {
    let timer: number;
    function update() {
      setToday(localDay());
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      window.clearTimeout(timer);
      timer = window.setTimeout(update, midnight.getTime() - Date.now() + 1);
    }
    update();
    window.addEventListener("focus", update);
    return () => { window.clearTimeout(timer); window.removeEventListener("focus", update); };
  }, []);
  return today;
}
