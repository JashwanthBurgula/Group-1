import type { Metadata } from "next";
import "./globals.css";
import { ProgressProvider } from "@/components/ProgressContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "TGPSC Group-I Mastery Platform | Prelims, Mains & Interview",
  description:
    "Structured bilingual preparation platform for TGPSC Group-I Services built on the official syllabus with Sunny AI teacher, 70% mastery gates, spaced repetition, and Mains rubric evaluation.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <ProgressProvider>
          <AppShell>{children}</AppShell>
        </ProgressProvider>
      </body>
    </html>
  );
}
