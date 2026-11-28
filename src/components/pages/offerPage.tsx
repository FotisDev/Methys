"use client";

import { ProductWithDiscount } from "@/_lib/backend/offers/actions";
import { Breadcrumbs } from "../breadcrumb/breadcrumbSchema";
import ProductCard from "../products/ProductCard";
import { useLocale, useT } from "@/i18n/client";
import { cn } from "@/_lib/utils/cn";

type OffersListProps = {
  offerProduct: ProductWithDiscount[];
};

export default function OffersPageComponent({ offerProduct }: OffersListProps) {
  const t = useT();
  const locale = useLocale();

  if (offerProduct.length === 0) {
    return (
      <section
        className={cn(
          "font-serif text-vintage-green pt-16 px-4 sm:px-6 min-h-[50vh]",
        )}
      >
        <h1 className={cn("text-lg py-2")}>{t("offers.title")}</h1>
        <p className={cn("text-gray-500")}>{t("offers.loginRequired")}</p>
      </section>
    );
  }

  const breadcrumbs = [
    { name: t("breadcrumbs.home"), slug: "/" },
    { name: t("offers.title"), slug: "/offers" },
  ];

  return (
    <section className={cn("font-serif text-vintage-green pt-16")}>
      <div className={cn("px-4 sm:px-6")}>
        <Breadcrumbs items={breadcrumbs} locale={locale} />
        <h1 className={cn("text-lg py-2")}>{t("offers.heading")}</h1>
      </div>

      <div className={cn("px-4 sm:px-6", "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6")}>
        {offerProduct.map((offer) => (
          <ProductCard
            key={offer.id}
            product={offer}
            originalPrice={offer.price}
            finalPrice={offer.discountedPrice}
          />
        ))}
      </div>
    </section>
  );
}
