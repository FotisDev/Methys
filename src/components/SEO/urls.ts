import { defaultLocale, locales, type Locale } from "@/i18n.config";
import { env } from "@/env";
import { localizePath } from "@/_lib/localizePath";

export const SITE_URL = (env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000")
  .trim()
  .replace(/\/+$/, "");

// English (the default locale) has no prefix: "/about" -> SITE_URL/about.
export function absoluteUrl(path = "/", locale: Locale = defaultLocale) {
  const clean = `/${path.replace(/^\/+/, "")}`;
  return `${SITE_URL}${localizePath(clean, locale)}`;
}

// hreflang map for a page: every locale version plus x-default.
export function languageAlternates(path = "/") {
  return {
    ...Object.fromEntries(locales.map((l) => [l, absoluteUrl(path, l)])),
    "x-default": absoluteUrl(path, defaultLocale),
  } as Record<Locale | "x-default", string>;
}

export function absoluteAssetUrl(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}/${path.replace(/^\/+/, "")}`;
}
