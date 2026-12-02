import type { Metadata } from "next";
import AccountPanel from "@/components/AccountPanel";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <>
      <PageHeader title="Account" subtitle="Your sign-in and your data." back={{ href: "/", label: "← Dashboard" }} />
      <AccountPanel />
    </>
  );
}
