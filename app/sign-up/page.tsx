import { clerkConfigured } from "@/lib/site-config";
import { redirect } from "next/navigation";
import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign Up",
};

export default function SignUpPage() {
  if (!clerkConfigured) redirect("/demo");
  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 px-4">
      <SignUp routing="hash" signInUrl="/sign-in" />
    </div>
  );
}
