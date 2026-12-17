import type { Metadata } from "next";
import { SampleCourse } from "./sample-course";

export const metadata: Metadata = {
  title: "Composer 2 sample course",
  description: "Try all three modules with practice questions and local grading.",
  robots: { index: false, follow: false },
};

export default function DemoPage() {
  return <SampleCourse />;
}
