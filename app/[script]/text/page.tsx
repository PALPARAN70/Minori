import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import ScriptTabs from "@/components/ScriptTabs";
import TextHub from "@/components/TextHub";
import { getScript, scripts } from "@/content";

type Props = { params: Promise<{ script: string }> };

export const metadata: Metadata = { title: "Outsourced text" };
export const dynamicParams = false;
export const generateStaticParams = () => scripts.map((s) => ({ script: s.slug }));

export default async function TextPage({ params }: Props) {
  const info = getScript((await params).script);
  if (!info) notFound();
  return (
    <>
      <PageHeader title={info.title} subtitle="Practice with text from outside the app." back={{ href: "/", label: "← Dashboard" }}>
        <ScriptTabs script={info.slug} active="text" />
      </PageHeader>
      <TextHub script={info.slug} />
    </>
  );
}
