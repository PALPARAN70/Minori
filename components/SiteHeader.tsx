"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AccountMenu from "./AccountMenu";
import { useAuth } from "./AppProvider";

export default function SiteHeader() {
  const path = usePathname();
  const pending = useAuth().daily?.pending ?? 0;
  return (
    <header className="site-header">
      <div className="site-bar">
        <Link href="/" className="brand" aria-label="Minori home" />
        <nav className="site-nav" aria-label="Main navigation">
          <Link href="/" aria-current={path === "/" ? "page" : undefined}>Dashboard</Link>
          <Link href="/daily" aria-current={path === "/daily" ? "page" : undefined}
            aria-label={pending ? `Daily, ${pending} unfinished ${pending === 1 ? "quest" : "quests"}` : undefined}>
            Daily{pending > 0 && <span className="quest-count" aria-hidden="true">{pending}</span>}
          </Link>
          <Link href="/review" aria-current={path === "/review" ? "page" : undefined}>Review</Link>
        </nav>
        <div className="site-account"><AccountMenu /></div>
      </div>
    </header>
  );
}
