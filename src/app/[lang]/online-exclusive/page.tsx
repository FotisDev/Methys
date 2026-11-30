import { fetchOnlineExclusive } from "@/_lib/backend/ProductWithStructure/action";
import { translateProducts } from "@/_lib/backend/translations/action";
import { OnlineProductsPageComponent } from "@/components/pages/OnlineProductsPage";
import { createMetadata } from "@/components/SEO/metadata";
import { getT } from "@/i18n/server";
import { cn } from "@/_lib/utils/cn";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  const t = await getT(lang);
  return createMetadata({
    locale: lang,
    MetaTitle: t("onlineExclusive.metaTitle"),
    MetaDescription: t("onlineExclusive.metaDescription"),
    canonical: "/online-exclusive",
    OpenGraphImageUrl: "/storage/v1/object/public/OpenGraphImages/about-us.jpg",
  });
}
export default async function OnlineExclusiveProducts({ params }: PageProps) {
  const { lang } = await params;
  const onlineProducts = await translateProducts(
    await fetchOnlineExclusive(),
    lang,
  );

  return (
    <>
      <section className={cn("padding-y px-0.5 bg-white")}>
        <OnlineProductsPageComponent products={onlineProducts} title={""} />
      </section>
    </>
  );
}
