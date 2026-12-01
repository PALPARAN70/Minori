import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { ScriptProgress, StoryStatus } from "@/components/Progress";
import ScriptTabs from "@/components/ScriptTabs";
import { getScript, scripts } from "@/content";
import { countWords, previewOf } from "@/lib/romaji";

type Props = { params: Promise<{ script: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => scripts.map((s) => ({ script: s.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getScript((await params).script)?.title };
}

export default async function ScriptPage({ params }: Props) {
  const info = getScript((await params).script);
  if (!info) notFound();
  return (
    <>
      <PageHeader title={info.title} subtitle="Stories written by Claude, with translations and word meanings." back={{ href: "/", label: "← Dashboard" }}>
        <ScriptTabs script={info.slug} active="stories" />
      </PageHeader>
      <div className="stack">
        <section className="card">
          <ScriptProgress script={info.slug} keys={info.stories.map((s) => `${info.slug}:${s.id}`)} />
        </section>
        <section className="list">
          {info.stories.map((s) => (
            <Link key={s.id} className="dcard" href={`/${info.slug}/${s.id}`}>
              <div className="row">
                <h2>{s.title}</h2>
                <span className="tag">{s.level}</span>
              </div>
              <p className="pv" lang="ja">{previewOf(s)}</p>
              <div className="foot">
                <span className="meta">{s.sentences.length} sentences, {countWords(s)} words</span>
                <StoryStatus textKey={`${info.slug}:${s.id}`} />
              </div>
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}
