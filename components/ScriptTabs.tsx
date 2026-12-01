import Link from "next/link";

export default function ScriptTabs({ script, active }: { script: string; active: "stories" | "text" }) {
  const tabs = [
    { key: "stories", label: "Built-in stories", href: `/${script}` },
    { key: "text", label: "Outsourced text", href: `/${script}/text` },
  ];
  return (
    <nav className="seg" aria-label="Content type">
      {tabs.map((t) => (
        <Link key={t.key} href={t.href} aria-current={active === t.key ? "page" : undefined}>{t.label}</Link>
      ))}
    </nav>
  );
}
