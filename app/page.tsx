import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import KanaChart from "@/components/KanaChart";
import { ScriptProgress } from "@/components/Progress";
import { scripts } from "@/content";

export default function Dashboard() {
  return (
    <>
      <PageHeader title="Minori" subtitle="Choose what you want to practice." />
      <section className="dash">
        {scripts.map((c) => (
          <article key={c.slug} className="dcard">
            <span className="glyph" lang="ja">{c.glyph}</span>
            <h2><Link href={`/${c.slug}`}>{c.title}</Link></h2>
            <p>{c.blurb}</p>
            <span className="tag">{c.stories.length} stories + your own text</span>
            <ScriptProgress script={c.slug} keys={c.stories.map((s) => `${c.slug}:${s.id}`)} />
            <KanaChart initialView={c.slug === "kanji" ? "both" : c.slug} />
          </article>
        ))}
      </section>
    </>
  );
}
