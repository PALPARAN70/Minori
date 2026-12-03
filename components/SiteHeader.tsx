"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AccountMenu from "./AccountMenu";

export default function SiteHeader() {
  const path = usePathname();
  return (
    <header className="site-header">
      <div className="site-bar">
        <Link href="/" className="brand" aria-label="Minori home" />
        <nav className="site-nav" aria-label="Main navigation">
          <Link href="/" aria-current={path === "/" ? "page" : undefined}>Dashboard</Link>
          <Link href="/review" aria-current={path === "/review" ? "page" : undefined}>Review</Link>
        </nav>
        <div className="site-account"><AccountMenu /></div>
      </div>
    </header>
  );
}
