import { clerkConfigured } from "@/lib/site-config";
import { redirect } from "next/navigation";
import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function SignInPage() {
  if (!clerkConfigured) redirect("/demo");
  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 px-4">
      <SignIn routing="hash" signUpUrl="/sign-up" />
    </div>
  );
}
