import Link from "@/components/LocaleLink/LocaleLink";
import SwiperComponent, { type CardStyle } from "../swipers/SwiperComponent";
import { ProductInDetails } from "@/_lib/types";
import { getLocale, getT } from "@/i18n/server";
import { translateProducts } from "@/_lib/backend/translations/action";
import { cn } from "@/_lib/utils/cn";

type ProductFetcher = () => Promise<ProductInDetails[] | null>;

type SeasonalCollectionProps = {
  title: string;
  href?: string;
  fetcher: ProductFetcher;
  // Pass it when known: falling back to getLocale() reads headers(), which
  // forces the whole page to render dynamically.
  locale?: string;
  // Render nothing instead of "No products found" (for optional sections).
  hideWhenEmpty?: boolean;
  cardStyle?: CardStyle;
};

export default async function SeasonalCollectionSection({
  title,
  href = "/collections",
  fetcher,
  locale: localeProp,
  hideWhenEmpty = false,
  cardStyle,
}: SeasonalCollectionProps) {
  const [rawItems, locale] = await Promise.all([
    fetcher(),
    localeProp ?? getLocale(),
  ]);
  const [items, t] = await Promise.all([
    translateProducts(rawItems, locale),
    getT(locale),
  ]);

  if (!items || !Array.isArray(items)) {
    if (hideWhenEmpty) return null;
    return <div>{t("common.noProductsFound")}</div>;
  }

  const validItems = items.filter(
    (item): item is NonNullable<typeof item> => item !== null,
  );

  if (validItems.length === 0) {
    if (hideWhenEmpty) return null;
    return <div>{t("common.noProductsFound")}</div>;
  }

  return (
    <section
      className={cn(
        "new-collection pb-1 sm:pb-12 md:pb-20 lg:pb-1 pt-5 fond-sans bg-white",
      )}
    >
      <div className={cn("flex items-center justify-between mb-6")}>
        <h2 className={cn("text-sm font-normal pl-2")}>
          <Link href={href} className={cn("text-black hover:underline")}>
            {title} →
          </Link>
        </h2>
      </div>

      <SwiperComponent items={validItems} cardStyle={cardStyle} />
    </section>
  );
}
