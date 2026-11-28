import { Suspense } from "react";
import Link from "@/components/LocaleLink/LocaleLink";
import { Breadcrumbs } from "@/components/breadcrumb/breadcrumbSchema";
import ProductCard from "@/components/products/ProductCard";
import ProductGrid from "@/components/products/ProductGrid";
import CollectionToolbar from "./CollectionToolbar";
import type { Translator } from "@/i18n/translate";
import type { Locale } from "@/i18n.config";
import type { ProductInDetails } from "@/_lib/types";
import { cn } from "@/_lib/utils/cn";

export type CollectionTab = { label: string; href: string; active: boolean };

type CollectionListingProps = {
  t: Translator;
  locale: Locale;
  title: string;
  breadcrumbs: { name: string; slug: string }[];
  // "View all" plus one per subcategory; the current one is underlined.
  tabs: CollectionTab[];
  // Already filtered, sorted and translated.
  products: ProductInDetails[];
};

// Layout shared by /collections/[category] and /collections/[category]/[sub]:
// title, subcategory tabs, sticky sort/filter bar, then the products.
export default function CollectionListing({
  t,
  locale,
  title,
  breadcrumbs,
  tabs,
  products,
}: CollectionListingProps) {
  return (
    <main
      className={cn(
        "w-full min-h-[80vh] pt-20 pb-16 font-serif text-vintage-green",
      )}
    >
      <div className={cn("px-4 sm:px-6")}>
        <Breadcrumbs items={breadcrumbs} locale={locale} />
        <h1 className={cn("mt-3 text-2xl md:text-3xl font-light capitalize")}>
          {title}
        </h1>

        <nav
          aria-label={title}
          className={cn(
            "mt-4 -mx-4 sm:-mx-6 px-4 sm:px-6 flex gap-6 overflow-x-auto scrollbar-hide whitespace-nowrap text-xs uppercase tracking-wider",
          )}
        >
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={tab.active ? "page" : undefined}
              className={cn(
                "py-3 border-b transition-colors",
                tab.active
                  ? "border-vintage-green"
                  : "border-transparent text-gray-500 hover:text-vintage-green",
              )}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>

      <Suspense fallback={<div className={cn("h-11 border-y")} />}>
        <CollectionToolbar count={products.length} />
      </Suspense>

      {products.length === 0 ? (
        <p className={cn("px-4 sm:px-6 py-24 text-center text-gray-500")}>
          {t("common.noProductsFound")}
        </p>
      ) : (
        <ProductGrid className={cn("mt-0.5")}>
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              priority={index < 4}
            />
          ))}
        </ProductGrid>
      )}
    </main>
  );
}
