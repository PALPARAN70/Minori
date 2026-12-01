import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <PageHeader title="Sign in" subtitle="Save your progress and texts, and use them on any device." back={{ href: "/", label: "← Dashboard" }} />
      <LoginForm />
    </>
  );
}
