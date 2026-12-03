import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import TextHub from "@/components/TextHub";
import { getScript, scripts } from "@/content";

type Props = { params: Promise<{ script: string }> };

export const metadata: Metadata = { title: "Import text" };
export const dynamicParams = false;
export const generateStaticParams = () => scripts.map((s) => ({ script: s.slug }));

export default async function TextPage({ params }: Props) {
  const info = getScript((await params).script);
  if (!info) notFound();
  return (
    <>
      <PageHeader title="Import text" subtitle={`Create or revisit a ${info.title} reading practice.`} back={{ href: "/", label: "← Dashboard" }} />
      <TextHub script={info.slug} />
    </>
  );
}
