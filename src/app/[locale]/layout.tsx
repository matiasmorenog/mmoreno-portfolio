import type { Metadata } from "next";
import { Fraunces, Inter, JetBrains_Mono, Silkscreen, Space_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import { profile, SITE_URL, ui, type Locale } from "@/content/site";
import {
  isLocale,
  localeAbsoluteUrl,
  localeHref,
  localeHtmlLang,
  localeLanguageAlternates,
} from "@/lib/i18n";
import "../globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

// Pixel font, only for the big step numbers in "Cómo trabajo".
const pixel = Silkscreen({
  variable: "--font-pixel",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

function siteTitle(locale: Locale): string {
  return `${profile.name} | ${profile.headline[locale].replace(/\s*\|\s*/g, " — ")}`;
}

function siteDescription(locale: Locale): string {
  return ui[locale].about.body[0];
}

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "es" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isLocale(raw)) return {};

  const locale = raw;
  const title = siteTitle(locale);
  const description = siteDescription(locale);
  const canonical = localeHref(locale);

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    authors: [{ name: profile.name, url: profile.githubUrl }],
    alternates: {
      canonical,
      languages: localeLanguageAlternates(),
    },
    openGraph: {
      title,
      description,
      url: localeAbsoluteUrl(locale),
      siteName: "Matías Moreno Portfolio",
      locale: locale === "es" ? "es_AR" : "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();

  return (
    <html
      lang={localeHtmlLang(raw)}
      className={`${inter.variable} ${fraunces.variable} ${jetbrains.variable} ${spaceGrotesk.variable} ${pixel.variable} h-full antialiased`}
    >
      <body data-theme="terminal" className="min-h-full bg-[var(--bg)] text-[var(--text)]">{children}</body>
    </html>
  );
}
