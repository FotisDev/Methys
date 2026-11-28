import { notFound } from "next/navigation";
import { HeaderProvider } from "@/components/providers/HeaderProvider";
import Footer from "@/components/footer/Footer";
import { createMetadata } from "@/components/SEO/metadata";
import { createCollectionPageSchema } from "@/_lib/schemasGenerators/collectionPageSchema";
import Schema from "@/components/schemas/SchemaMarkUp";
import DropDownMenu from "@/components/header/DropDownMenu";
import { getCategoryBySlug } from "@/_lib/backend/CategoryById/action";
import { getAllCategoriesWithSubcategories } from "@/_lib/backend/CategoriesWithSubcategoriesAction/action";
import { getProductsByCategoryIds } from "@/_lib/backend/ProductWithStructure/action";
import { translateProducts } from "@/_lib/backend/translations/action";
import CollectionListing from "@/components/collections/CollectionListing";
import { collectionTabs } from "@/components/collections/collectionTabs";
import {
  filterAndSortProducts,
  parseListingParams,
} from "@/_lib/utils/productListing";
import { getT } from "@/i18n/server";
import { translateCategory } from "@/i18n/translate";
import { defaultLocale, isLocale } from "@/i18n.config";

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; lang: string }>;
}) {
  const { category, lang } = await params;
  const categorySlug = decodeURIComponent(category);
  const t = await getT(lang);

  try {
    const foundCategory = await getCategoryBySlug(categorySlug);

    if (!foundCategory || foundCategory.parent_id !== null) {
      return createMetadata({
        locale: lang,
        MetaTitle: t("collections.categoryNotFoundTitle"),
        MetaDescription: t("collections.categoryNotFoundDescription"),
        canonical: `/collections/${categorySlug}`,
        robots: { index: false, follow: false },
      });
    }

    const name = translateCategory(t, foundCategory.slug, foundCategory.name);
    return createMetadata({
      locale: lang,
      MetaTitle: t("collections.categoryMetaTitle", { name }),
      MetaDescription: t("collections.categoryMetaDescription", { name }),
      canonical: `/collections/${categorySlug}`,
      OpenGraphImageUrl:
        "/storage/v1/object/public/OpenGraphImages/about-us.jpg",
    });
  } catch {
    return createMetadata({
      locale: lang,
      MetaTitle: t("collections.categoryNotFoundTitle"),
      MetaDescription: t("common.errorLoading"),
      canonical: `/collections/${categorySlug}`,
      robots: { index: false, follow: false },
    });
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string; lang: string }>;
  searchParams: Promise<{
    min?: string;
    max?: string;
    size?: string;
    sort?: string;
  }>;
}) {
  const { category, lang } = await params;
  const categorySlug = decodeURIComponent(category);
  const locale = isLocale(lang) ? lang : defaultLocale;
  const t = await getT(locale);

  const allCategories = await getAllCategoriesWithSubcategories();
  const parentCategory = allCategories.find(
    (cat) => cat.slug === categorySlug && cat.parent_id === null,
  );
  if (!parentCategory) {
    notFound();
  }
  const subcategories = allCategories.filter(
    (cat) => cat.parent_id === parentCategory.id,
  );

  // Every product of every subcategory: shoppers see products right away and
  // narrow down with the tabs, instead of clicking through category tiles.
  const products = await getProductsByCategoryIds(
    subcategories.map((sub) => sub.id),
  );
  const visibleProducts = await translateProducts(
    filterAndSortProducts(products, parseListingParams(await searchParams)),
    locale,
  );

  const categoryName = translateCategory(
    t,
    parentCategory.slug,
    parentCategory.name,
  );
  const schema = createCollectionPageSchema({
    locale,
    path: `/collections/${categorySlug}`,
    name: categoryName,
    description: t("collections.categoryIntro", { name: categoryName }),
    items: subcategories.map((sub) => ({
      name: translateCategory(t, sub.slug, sub.name),
      path: `/collections/${categorySlug}/${sub.slug}`,
      imageUrl: sub.image_url ?? undefined,
    })),
  });

  const breadcrumbItems = [
    { name: t("breadcrumbs.home"), slug: "/" },
    { name: t("breadcrumbs.collections"), slug: "/collections" },
    { name: categoryName, slug: `/collections/${categorySlug}` },
  ];

  return (
    <HeaderProvider forceOpaque={true} dropDownMenu={<DropDownMenu />}>
      <Schema markup={schema} />
      <CollectionListing
        t={t}
        locale={locale}
        title={categoryName}
        breadcrumbs={breadcrumbItems}
        tabs={collectionTabs(t, parentCategory, subcategories, null)}
        products={visibleProducts ?? []}
      />
      <Footer />
    </HeaderProvider>
  );
}
