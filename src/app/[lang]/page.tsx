import Footer from "@/components/footer/Footer";
import { HeaderProvider } from "@/components/providers/HeaderProvider";
import Hero from "@/components/header/Hero";
import PhotoVideoSection from "@/components/sections/photoAndVideoSection";
import type { Metadata } from "next";
import { Suspense } from "react";
import CategoriesSection from "@/components/sections/CategoriesSection";
import {
  ProductByAutumnSeason,
  ProductBySpringSeason,
  ProductBySummerSeason,
  ProductByWinterSeason,
  ProductNewArrivals,
} from "@/_lib/backend/ProductWithStructure/action";
import { getSeason, type Season } from "@/_lib/utils/season";
import { createMetadata } from "@/components/SEO/metadata";
import { createWebSiteSchema } from "@/_lib/schemasGenerators/createProductSchema";
import { createOrganizationSchema } from "@/_lib/schemasGenerators/createOrganizationSchema";
import Schema from "@/components/schemas/SchemaMarkUp";
import SeasonalCollectionSection from "@/components/sections/SeasonalCollectionSection";
import SeasonalCollectionSkeleton from "@/components/skeletons/SeasonalCollectionSkeleton";
import DropDownMenu from "@/components/header/DropDownMenu";
import { getT } from "@/i18n/server";
import { isLocale, defaultLocale } from "@/i18n.config";
import { cn } from "@/_lib/utils/cn";

type PageProps = { params: Promise<{ lang: string }> };

// Re-render hourly so the seasonal section switches on its own when the
// season changes, instead of staying frozen at build time.
export const revalidate = 3600;

const seasonalCollections = {
  winter: { fetcher: ProductByWinterSeason, titleKey: "home.winterCollection" },
  spring: { fetcher: ProductBySpringSeason, titleKey: "home.springCollection" },
  summer: { fetcher: ProductBySummerSeason, titleKey: "home.summerCollection" },
  autumn: { fetcher: ProductByAutumnSeason, titleKey: "home.autumnCollection" },
} as const satisfies Record<Season, unknown>;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang } = await params;
  const t = await getT(lang);
  return createMetadata({
    locale: lang,
    MetaTitle: t("home.metaTitle"),
    MetaDescription: t("home.metaDescription"),
    canonical: "/",
  });
}

export default async function Home({ params }: PageProps) {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : defaultLocale;
  const t = await getT(locale);
  const seasonal = seasonalCollections[getSeason()];

  return (
    <section className={cn("home-page")}>
      <Schema markup={createOrganizationSchema(locale)} />
      <Schema markup={createWebSiteSchema(locale, t("home.metaDescription"))} />
      <HeaderProvider forceOpaque={false} dropDownMenu={<DropDownMenu />}>
        <Suspense>
          <Hero />
        </Suspense>

        <Suspense fallback={<SeasonalCollectionSkeleton />}>
          <SeasonalCollectionSection
            title={t("home.newArrivals")}
            fetcher={ProductNewArrivals}
            locale={locale}
            cardStyle="quickShop"
          />
        </Suspense>

        <Suspense fallback={null}>
          <PhotoVideoSection />
        </Suspense>

        <Suspense fallback={null}>
          <CategoriesSection />
        </Suspense>

        <Suspense fallback={<SeasonalCollectionSkeleton />}>
          <SeasonalCollectionSection
            title={t(seasonal.titleKey)}
            fetcher={seasonal.fetcher}
            locale={locale}
            cardStyle="quickShop"
          />
        </Suspense>

        <Footer />
      </HeaderProvider>
    </section>
  );
}
