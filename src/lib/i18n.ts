import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/content/site";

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

export function localeHref(locale: Locale, hash = ""): string {
  const path = locale === "en" ? "/" : `/${locale}`;
  return `${path}${hash}`;
}
