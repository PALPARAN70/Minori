import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import KanaChart from "@/components/KanaChart";
import ImportTextButton from "@/components/ImportTextButton";
import ContinueLearning from "@/components/ContinueLearning";
import { ScriptProgress } from "@/components/Progress";
import { scripts } from "@/content";

export default function Dashboard() {
  return (
    <>
      <PageHeader title="Reading practice" subtitle="Choose a script to start a story." />
      <ContinueLearning stories={scripts.flatMap(c => c.stories.map(({ id, title, level }) => ({ id, title, level, script: c.slug })))} />
      <section className="dash">
        {scripts.map((c) => (
          <article key={c.slug} className="dcard">
            <span className="glyph" lang="ja">{c.glyph}</span>
            <h2><Link href={`/${c.slug}`}>{c.title}</Link></h2>
            <p>{c.blurb}</p>
            <span className="tag">{c.stories.length} stories</span>
            <ScriptProgress script={c.slug} keys={c.stories.map((s) => `${c.slug}:${s.id}`)} />
            <KanaChart initialView={c.slug} />
          </article>
        ))}
      </section>
      <section className="import-panel">
        <div>
          <h2>Practice your own text</h2>
          <p>Paste Japanese, upload a .txt file, or import a Wikipedia introduction.</p>
        </div>
        <ImportTextButton scripts={scripts.map(({ slug, glyph, title }) => ({ slug, glyph, title }))} />
      </section>
    </>
  );
}
