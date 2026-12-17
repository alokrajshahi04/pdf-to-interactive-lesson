import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fustat";
import { clerkConfigured, uploadsConfigured } from "@/lib/site-config";
import { SiteCapabilities } from "./components/site-capabilities";
import { metadataBase, ogImage, twitterImage } from "./seo";
import "./globals.css";
import PlausibleProvider from "next-plausible";
import { ClerkProvider } from "@clerk/nextjs";
import { Navbar } from "./components/navbar";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: "PDF to Interactive Lesson | Turn PDFs into AI Courses",
    template: "%s | PDF to Interactive Lesson",
  },
  description:
    "Upload any PDF and transform it into a personalized, interactive AI course with quizzes, lessons, and progress tracking.",
  keywords: [
    "PDF",
    "interactive lessons",
    "course generator",
    "AI",
    "education",
    "learning",
    "Together AI",
  ],
  authors: [{ name: "PDF to Interactive Lesson" }],
  openGraph: {
    title: "PDF to Interactive Lesson | Turn PDFs into AI Courses",
    description:
      "Upload any PDF and transform it into a personalized, interactive AI course with quizzes, lessons, and progress tracking.",
    type: "website",
    siteName: "PDF to Interactive Lesson",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "PDF to Interactive Lesson | Turn PDFs into AI Courses",
    description:
      "Upload any PDF and transform it into a personalized, interactive AI course with quizzes, lessons, and progress tracking.",
    images: [twitterImage],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = (
    <SiteCapabilities auth={clerkConfigured} uploads={uploadsConfigured}>
      <Navbar />
      {children}
    </SiteCapabilities>
  );
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function() {
              try {
                var theme = localStorage.getItem('theme');
                if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                }
              } catch(e) {}
            })();`,
          }}
        />
        {uploadsConfigured && <PlausibleProvider domain="pdf.tolti.app" />}
      </head>
      <body className="antialiased bg-white dark:bg-neutral-950 transition-colors duration-300">
        {clerkConfigured ? <ClerkProvider>{content}</ClerkProvider> : content}
      </body>
    </html>
  );
}
