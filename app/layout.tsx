import type { Metadata, Viewport } from "next";
import Link from "next/link";
import AccountMenu from "@/components/AccountMenu";
import AppProvider from "@/components/AppProvider";
import MigrateBanner from "@/components/MigrateBanner";
import ThemeToggle from "@/components/ThemeToggle";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Minori · Japanese Reading Practice", template: "%s · Minori" },
  description: "Practice reading Japanese paragraphs word by word.",
};

// Runs before first paint so a saved Light/Dark choice never flashes the wrong theme.
const THEME_SCRIPT = 'try{var t=localStorage.getItem("minori:theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}';

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Noto+Sans+JP:wght@400;500;700&display=swap"
        />
      </head>
      <body suppressHydrationWarning>
        <AppProvider>
          <div className="wrap">
            <div className="topbar">
              <Link className="back" href="/review">Review</Link>
              <ThemeToggle />
              <AccountMenu />
            </div>
            <MigrateBanner />
            {children}
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
