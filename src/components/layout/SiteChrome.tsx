"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { HeaderProvider } from "@/components/providers/HeaderProvider";
import Footer from "@/components/footer/Footer";

// Focused flows (auth, checkout result pages, admin entry) render without
// the site header and footer.
const NO_CHROME_PREFIXES = [
  "/login",
  "/createAccount",
  "/forgot-password",
  "/reset-password",
  "/checkout",
  "/success",
  "/canceled",
  "/newsletter",
  "/product-entry",
];

// Pages with a full-bleed hero: the header starts transparent.
const TRANSPARENT_HEADER_PATHS = ["/", "/customer-support"];

const NO_FOOTER_PATHS = ["/customer-support"];

function stripLocale(pathname: string) {
  const rest = pathname.split("/").slice(2).join("/");
  return `/${rest}`;
}

function matchesPrefix(path: string, prefix: string) {
  return path === prefix || path.startsWith(`${prefix}/`);
}

function useRoutePath() {
  return stripLocale(usePathname() ?? "/");
}

export function SiteHeader({ dropDownMenu }: { dropDownMenu: ReactNode }) {
  const path = useRoutePath();
  if (NO_CHROME_PREFIXES.some((p) => matchesPrefix(path, p))) return null;

  return (
    <HeaderProvider
      forceOpaque={!TRANSPARENT_HEADER_PATHS.includes(path)}
      dropDownMenu={dropDownMenu}
    />
  );
}

export function SiteFooter() {
  const path = useRoutePath();
  if (NO_CHROME_PREFIXES.some((p) => matchesPrefix(path, p))) return null;
  if (NO_FOOTER_PATHS.includes(path)) return null;

  return <Footer />;
}
