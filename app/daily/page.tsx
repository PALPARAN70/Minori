import type { Metadata } from "next";
import DailyQuests from "@/components/DailyQuests";
import PageHeader from "@/components/PageHeader";
import { storyChoices } from "@/content";

export const metadata: Metadata = { title: "Daily quests" };

export default function DailyPage() {
  return <>
    <PageHeader title="Daily quests" subtitle="Finish a reading and practice the words due today." />
    <DailyQuests stories={storyChoices} />
  </>;
}
