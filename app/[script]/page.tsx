import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import KanaChart from "@/components/KanaChart";
import { ScriptProgress } from "@/components/Progress";
import ScriptTabs from "@/components/ScriptTabs";
import StoryList from "@/components/StoryList";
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
        <div className="story-tools">
          <ScriptProgress script={info.slug} keys={info.stories.map((s) => `${info.slug}:${s.id}`)} />
          <KanaChart initialView={info.slug === "kanji" ? "both" : info.slug} entry="quiz" />
        </div>
        <StoryList
          script={info.slug}
          stories={info.stories.map((s) => ({ id: s.id, title: s.title, level: s.level, preview: previewOf(s), sentences: s.sentences.length, words: countWords(s) }))}
        />
      </div>
    </>
  );
}
