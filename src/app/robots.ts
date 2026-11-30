import type { MetadataRoute } from "next";
import { SITE_URL } from "@/components/SEO/urls";
import { env } from "@/env";

const PRIVATE_PATHS = [
  "/cart",
  "/checkout",
  "/success",
  "/canceled",
  "/Wishlist",
  "/login",
  "/createAccount",
  "/forgot-password",
  "/reset-password",
  "/offers",
  "/product-entry",
];

export default function robots(): MetadataRoute.Robots {
  if (!env.NEXT_PUBLIC_IS_LIVE_SITE) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // English pages have no locale prefix, so block both /cart and /el/cart.
      disallow: ["/api/", ...PRIVATE_PATHS.flatMap((p) => [p, `/*${p}`])],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
