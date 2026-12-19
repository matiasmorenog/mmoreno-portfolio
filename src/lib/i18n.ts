import {
  DEFAULT_LOCALE,
  LOCALES,
  SITE_URL,
  type Locale,
} from "@/content/site";

export function isLocale(value: string): value is Locale {
  return (LOCALES as string[]).includes(value);
}

export function resolveLocale(value: string | undefined): Locale {
  if (value && isLocale(value)) return value;
  return DEFAULT_LOCALE;
}

export function alternateLocale(locale: Locale): Locale {
  return locale === "en" ? "es" : "en";
}

/** Relative path for links and metadata. Every language has its own prefix (`/es`, `/en`);
 *  the bare `/` only serves the default language (see proxy.ts). */
export function localeHref(locale: Locale, hash = ""): string {
  return `/${locale}${hash}`;
}

export function localeHtmlLang(locale: Locale): string {
  return locale === "es" ? "es-AR" : "en";
}

/** Absolute URL for sitemap / Open Graph. */
export function localeAbsoluteUrl(locale: Locale): string {
  return `${SITE_URL}${localeHref(locale)}`;
}

/**
 * hreflang map for Next metadata `alternates.languages`
 * (and absolute URLs when needed).
 */
export function localeLanguageAlternates({
  absolute = false,
}: { absolute?: boolean } = {}): Record<string, string> {
  const toHref = absolute ? localeAbsoluteUrl : localeHref;
  return {
    en: toHref("en"),
    es: toHref("es"),
    "x-default": toHref(DEFAULT_LOCALE),
  };
}
