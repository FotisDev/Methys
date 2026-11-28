"use client";

import Image from "next/image";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Provider } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/_lib/supabase/client";
import { useLocale, useT } from "@/i18n/client";
import { cn } from "@/_lib/utils/cn";

const providers = [
  {
    id: "google",
    icon: "/google.jpg",
    iconClass: "w-10 h-10",
    labelKey: "auth.signInWithGoogle",
  },
  {
    id: "facebook",
    icon: "/facebook.png",
    iconClass: "w-9 h-9",
    labelKey: "auth.signInWithFacebook",
  },
] as const satisfies ReadonlyArray<{ id: Provider } & Record<string, string>>;

// Set by /api/auth/callback when the provider login didn't go through.
function CallbackError() {
  const t = useT();
  const failed = useSearchParams().get("error") === "social";
  if (!failed) return null;
  return (
    <p className={cn("text-red-600 text-center text-sm")}>
      {t("auth.socialLoginFailed")}
    </p>
  );
}

// Google / Facebook sign-in. Supabase sends the user to the provider and back
// to /api/auth/callback, which creates the session and redirects onwards.
// Works for both sign-in and sign-up: the account is created on first login.
export default function SocialLoginButtons({
  disabled = false,
}: {
  disabled?: boolean;
}) {
  const t = useT();
  const locale = useLocale();
  const [pending, setPending] = useState<Provider | null>(null);
  const [error, setError] = useState<string | null>(null);

  const signIn = async (provider: Provider) => {
    setPending(provider);
    setError(null);

    const callback = new URL("/api/auth/callback", window.location.origin);
    callback.searchParams.set("locale", locale);

    const { error } = await createSupabaseBrowserClient().auth.signInWithOAuth(
      { provider, options: { redirectTo: callback.toString() } },
    );

    // On success the browser is already navigating to the provider.
    if (error) {
      console.error(`${provider} sign in failed:`, error.message);
      setError(t("auth.socialLoginFailed"));
      setPending(null);
    }
  };

  return (
    <div className={cn("space-y-3")}>
      <div className={cn("flex flex-col md:flex-row gap-4 md:gap-6")}>
        {providers.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => signIn(p.id)}
            disabled={disabled || pending !== null}
            className={cn(
              "flex items-center justify-start gap-4 px-4 py-2 border border-gray-300 bg-vintage-white/50 rounded-3xl w-full transition-all cursor-pointer",
              "hover:scale-105 hover:shadow-2xl hover:shadow-vintage-green",
              "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none",
            )}
          >
            <Image
              src={p.icon}
              className={cn("rounded-full", p.iconClass)}
              width={40}
              height={40}
              alt=""
            />
            <span className={cn("text-vintage-green text-sm font-medium")}>
              {t(p.labelKey)}
            </span>
          </button>
        ))}
      </div>
      {error ? (
        <p className={cn("text-red-600 text-center text-sm")}>{error}</p>
      ) : (
        <Suspense fallback={null}>
          <CallbackError />
        </Suspense>
      )}
    </div>
  );
}
