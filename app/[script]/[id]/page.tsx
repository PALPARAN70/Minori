import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PracticeView from "@/components/PracticeView";
import { getScript, scripts } from "@/content";
import { parseStory } from "@/lib/romaji";

type Props = { params: Promise<{ script: string; id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  scripts.flatMap((s) => s.stories.map((st) => ({ script: s.slug, id: st.id })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { script, id } = await params;
  return { title: getScript(script)?.stories.find((s) => s.id === id)?.title };
}

export default async function StoryPage({ params }: Props) {
  const { script, id } = await params;
  const info = getScript(script);
  const i = info?.stories.findIndex((s) => s.id === id) ?? -1;
  if (!info || i < 0) notFound();
  const story = info.stories[i];
  const next = info.stories[(i + 1) % info.stories.length];
  return (
    <PracticeView
      script={info.slug}
      storyKey={`${script}:${id}`}
      heading={info.title}
      backHref={`/${script}`}
      backLabel="← Built-in stories"
      title={story.title}
      tag={story.level}
      translation={story.translation}
      words={parseStory(story)}
      next={{ href: `/${script}/${next.id}`, label: "Next Story" }}
    />
  );
}
