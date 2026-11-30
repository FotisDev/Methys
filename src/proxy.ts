import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale } from "@/i18n.config";
import { LOCALE_HEADER } from "@/i18n/constants";
import { localizePath, splitLocale } from "@/_lib/localizePath";
import { env } from "@/env";

// Μόνο αυτά τα paths χρειάζονται auth check
const protectedPaths = ["/offers", "/account", "/product-entry"];
const authPaths = ["/login", "/createAccount"];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const { locale, path: pathnameWithoutLocale } = splitLocale(pathname);
  const hasPrefix = pathnameWithoutLocale !== pathname;

  // 1. English has no prefix: /en/about -> /about (308, so search engines
  //    consolidate signals on the unprefixed URL).
  if (hasPrefix && locale === defaultLocale) {
    const url = request.nextUrl.clone();
    url.pathname = pathnameWithoutLocale;
    return NextResponse.redirect(url, 308);
  }

  // Unprefixed URLs are served by the /en routes behind the scenes.
  const rewriteUrl = hasPrefix
    ? null
    : (() => {
        const url = request.nextUrl.clone();
        url.pathname =
          pathname === "/"
            ? `/${defaultLocale}`
            : `/${defaultLocale}${pathname}`;
        return url;
      })();

  // Lets server components read the locale without receiving the [lang] param.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LOCALE_HEADER, locale);

  const continueRequest = () =>
    rewriteUrl
      ? NextResponse.rewrite(rewriteUrl, {
          request: { headers: requestHeaders },
        })
      : NextResponse.next({ request: { headers: requestHeaders } });

  // 2. Αν δεν είναι protected/auth path, skip το Supabase εντελώς
  const needsAuthCheck =
    protectedPaths.some((p) => pathnameWithoutLocale.startsWith(p)) ||
    authPaths.some((p) => pathnameWithoutLocale === p);

  if (!needsAuthCheck) {
    return continueRequest();
  }

  // 3. Supabase μόνο για protected paths
  let supabaseResponse = continueRequest();

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          requestHeaders.set("cookie", request.headers.get("cookie") ?? "");
          supabaseResponse = NextResponse.next({
            request: { headers: requestHeaders },
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (
    !user &&
    protectedPaths.some((p) => pathnameWithoutLocale.startsWith(p))
  ) {
    return NextResponse.redirect(
      new URL(localizePath("/login", locale), request.url),
    );
  }

  if (user && authPaths.some((p) => pathnameWithoutLocale === p)) {
    return NextResponse.redirect(
      new URL(localizePath("/account", locale), request.url),
    );
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|favicon\\.ico|robots\\.txt|(?:[^/]+/)?llms\\.txt|(?:[^/]+/)?sitemaps/.*|(?:[^/]+/)?sitemap.*\\.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp4|mp3|webm|ogg)$).*)",
  ],
};
