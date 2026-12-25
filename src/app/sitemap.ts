import type { MetadataRoute } from "next";
import { LOCALES } from "@/content/site";
import { localeAbsoluteUrl, localeLanguageAlternates } from "@/lib/i18n";

/** One entry per language (/es, /en), each pointing at the other through hreflang. */
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = localeLanguageAlternates({ absolute: true });

  return LOCALES.map((locale) => ({
    url: localeAbsoluteUrl(locale),
    changeFrequency: "monthly",
    priority: 1,
    alternates: { languages },
  }));
}
