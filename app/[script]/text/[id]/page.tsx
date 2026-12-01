import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CustomPractice from "@/components/CustomPractice";
import { getScript } from "@/content";

export const metadata: Metadata = { title: "Your text" };

export default async function CustomTextPage({ params }: { params: Promise<{ script: string; id: string }> }) {
  const { script, id } = await params;
  const info = getScript(script);
  if (!info) notFound();
  return <CustomPractice script={info.slug} heading={info.title} id={id} />;
}
