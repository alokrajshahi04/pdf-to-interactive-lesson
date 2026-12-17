import type { Metadata } from "next";
import { Practice } from "./practice";

export const metadata: Metadata = {
  title: "Practice from notes",
  description: "Paste a passage from a PDF to make a local fill-in-the-blank quiz.",
  robots: { index: false, follow: false },
};

export default function PracticePage() {
  return <Practice />;
}
