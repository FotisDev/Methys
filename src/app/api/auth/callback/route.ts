import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/_lib/supabase/server";
import { getUserRole } from "@/_lib/backend/auth";
import { defaultLocale, isLocale } from "@/i18n.config";
import { localizePath } from "@/_lib/localizePath";

// Google / Facebook send the user back here with a one-time `code`
// (PKCE flow). Swap it for a session cookie, then continue to the account
// page (or the admin page for admins), the same as an email/password login.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const localeParam = searchParams.get("locale") ?? "";
  const locale = isLocale(localeParam) ? localeParam : defaultLocale;
  const code = searchParams.get("code");

  const failed = NextResponse.redirect(
    new URL(`${localizePath("/login", locale)}?error=social`, origin),
  );

  // The user cancelled on the provider's screen, or the provider errored.
  if (!code) return failed;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    console.error("OAuth callback failed:", error?.message);
    return failed;
  }

  const role = await getUserRole(data.user.id);
  const next = role === "admin" ? "/product-entry" : "/account";
  return NextResponse.redirect(new URL(localizePath(next, locale), origin));
}
