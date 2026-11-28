"use client";
import { ProductInDetails } from "@/_lib/types";
import { Breadcrumbs } from "../breadcrumb/breadcrumbSchema";
import ProductCard from "../products/ProductCard";
import ProductGrid from "../products/ProductGrid";
import { useLocale, useT } from "@/i18n/client";
import { cn } from "@/_lib/utils/cn";

type OnlineProductProps = {
  products: ProductInDetails[] | null;
  title?: string;
};

export function OnlineProductsPageComponent({ products }: OnlineProductProps) {
  const t = useT();
  const locale = useLocale();
  const breadcrumbs = [
    { name: t("breadcrumbs.home"), slug: "/" },
    { name: t("onlineExclusive.title"), slug: "/online-exclusive" },
  ];

  return (
    <section className={cn("font-serif text-vintage-green pt-16")}>
      <div className={cn("px-4 sm:px-6")}>
        <Breadcrumbs items={breadcrumbs} locale={locale} />
        <h1 className={cn("text-lg py-2")}>{t("onlineExclusive.title")}</h1>
      </div>

      <ProductGrid className={cn("mt-4")}>
        {products &&
          products.length > 0 &&
          products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
      </ProductGrid>
    </section>
  );
}
