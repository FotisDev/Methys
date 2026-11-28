"use client";
import { ProductInDetails } from "@/_lib/types";
import { Breadcrumbs } from "../breadcrumb/breadcrumbSchema";
import ProductCard from "../products/ProductCard";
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
    <section className={cn("font-serif text-vintage-green pt-16 px-4 sm:px-6")}>
      <Breadcrumbs items={breadcrumbs} locale={locale} />
      <h1 className={cn("text-lg py-2")}>{t("onlineExclusive.title")}</h1>

      <div
        className={cn(
          "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6",
        )}
      >
        {products &&
          products.length > 0 &&
          products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
      </div>
    </section>
  );
}
