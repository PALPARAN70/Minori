import Link from "next/link";
import type { ReactNode } from "react";

export default function PageHeader({ title, subtitle, back, children }: {
  title: string;
  subtitle: string;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <header>
      <div>
        {back && <Link className="back" href={back.href}>{back.label}</Link>}
        <h1>{title}</h1>
        <p className="sub">{subtitle}</p>
      </div>
      {children}
    </header>
  );
}
