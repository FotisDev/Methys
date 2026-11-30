import { defaultLocale, isLocale, type Locale } from "@/i18n.config";

// Splits a pathname into its locale and the rest ("/el/help" -> el, "/help").
// The default locale has no prefix, so an unprefixed path is the default locale.
export function splitLocale(pathname: string): {
  locale: Locale;
  path: string;
} {
  const firstSegment = pathname.split(/[/?#]/)[1];
  if (!isLocale(firstSegment)) return { locale: defaultLocale, path: pathname };

  const rest = pathname.slice(firstSegment.length + 1);
  return {
    locale: firstSegment,
    path: rest.startsWith("/") ? rest : `/${rest}`,
  };
}

// Builds the public path for a locale: "/help" -> "/el/help" for Greek, and
// "/help" for the default locale (English has no prefix).
// Leaves external URLs and hash/query-only links alone. A path that already
// names a non-default locale keeps it; a "/en/..." path loses the prefix.
export function localizePath(path: string, locale?: string) {
  if (!path.startsWith("/") || path.startsWith("//")) return path;

  const split = splitLocale(path);
  const hasLocale = split.path !== path;
  if (hasLocale && split.locale !== defaultLocale) return path;

  const bare = split.path;
  const lang = hasLocale
    ? defaultLocale
    : isLocale(locale)
      ? locale
      : defaultLocale;
  if (lang === defaultLocale) return bare;

  // "/" -> "/el", "/?q" -> "/el?q", "/help" -> "/el/help"
  return bare === "/" || /^\/[?#]/.test(bare)
    ? `/${lang}${bare.slice(1)}`
    : `/${lang}${bare}`;
}
