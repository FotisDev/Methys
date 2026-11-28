"use client";

import ProductCard from "@/components/products/ProductCard";
import ProductGrid from "@/components/products/ProductGrid";
import { ProductInDetails } from "@/_lib/types";
import { Breadcrumbs } from "../breadcrumb/breadcrumbSchema";
import { useLocale, useT } from "@/i18n/client";
import { cn } from "@/_lib/utils/cn";

interface SeasonalCollectionPageProps {
  products: ProductInDetails[] | null;
  title?: string;
}

export function SeasonalCollectionPageComponent({
  products,
}: SeasonalCollectionPageProps) {
  const t = useT();
  const locale = useLocale();

  if (!products || products.length === 0) {
    return <p>{t("common.noProductsFound")}</p>;
  }

  const breadcrumbs = [
    { name: t("breadcrumbs.home"), slug: "/" },
    { name: t("seasonalCollection.title"), slug: "/seasonal-collection" },
  ];

  return (
    <section className={cn("font-serif text-vintage-green pt-16")}>
      <div className={cn("px-4 sm:px-6")}>
        <Breadcrumbs items={breadcrumbs} locale={locale} />
        <h1 className={cn("text-lg py-2")}>{t("seasonalCollection.title")}</h1>
      </div>
      <ProductGrid className={cn("mt-4")}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ProductGrid>
    </section>
  );
}
