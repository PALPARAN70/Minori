import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import RegisterForm from "@/components/RegisterForm";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <>
      <PageHeader title="Create account" subtitle="Save your progress and texts, and use them on any device." back={{ href: "/", label: "← Dashboard" }} />
      <RegisterForm />
    </>
  );
}
