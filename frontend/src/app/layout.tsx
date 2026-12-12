import type { Metadata } from "next";
import { Nunito } from "next/font/google";

import { THEME_BOOTSTRAP_SCRIPT } from "@/lib/theme";

import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  weight: ["400", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Duolingo - Learn Spanish",
  description: "A Duolingo-inspired language learning path with lessons, XP, hearts, and streaks.",
};

/**
 * Root HTML shell. Nunito is the rounded sans baseline for Duolingo-like UI.
 * The inline theme script applies a stored `.dark` class before paint so
 * hydration does not flash light mode when the learner previously chose ON.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
      </head>
      <body className="min-h-full overflow-x-clip bg-duo-page font-sans text-duo-text">
        {children}
      </body>
    </html>
  );
}
