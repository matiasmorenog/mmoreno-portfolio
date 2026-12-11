import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["600", "800"],
});

export const metadata: Metadata = {
  title: "Matías Moreno | Software Engineer — React, TypeScript, Next.js & Node.js",
  description:
    "Software Engineer with a strong React, TypeScript, and Next.js frontend background, plus full-stack experience with Node.js, REST APIs, and PostgreSQL.",
  authors: [{ name: "Matías Moreno", url: "https://github.com/matiasmorenog" }],
  openGraph: {
    title: "Matías Moreno | Software Engineer",
    description:
      "Production web apps with a strong frontend focus — Rocha, Nexus, and 10+ years across SaaS, B2B, healthcare, banking, and industrial platforms.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${bricolage.variable} h-full antialiased`}>
      <body className="min-h-full bg-[var(--bg)] text-[var(--text)]">{children}</body>
    </html>
  );
}
