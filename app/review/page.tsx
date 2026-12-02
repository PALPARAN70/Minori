import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ReviewPanel from "@/components/ReviewPanel";

export const metadata: Metadata = { title: "Review" };

export default function ReviewPage() {
  return (
    <>
      <PageHeader title="Review" subtitle="See how your scores are moving and which words you miss most." back={{ href: "/", label: "← Dashboard" }} />
      <ReviewPanel />
    </>
  );
}
