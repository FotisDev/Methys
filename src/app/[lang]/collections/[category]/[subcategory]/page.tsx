import { notFound } from "next/navigation";
import { HeaderProvider } from "@/components/providers/HeaderProvider";
import Footer from "@/components/footer/Footer";
import { getProductsByCategoryId } from "@/_lib/backend/ProductWithStructure/action";
import { createMetadata } from "@/components/SEO/metadata";
import { Metadata } from "next";
import { createCollectionPageSchema } from "@/_lib/schemasGenerators/collectionPageSchema";
import Schema from "@/components/schemas/SchemaMarkUp";
import DropDownMenu from "@/components/header/DropDownMenu";
import { getAllCategoriesWithSubcategories } from "@/_lib/backend/CategoriesWithSubcategoriesAction/action";
import { getT } from "@/i18n/server";
import { translateProducts } from "@/_lib/backend/translations/action";
import { translateCategory } from "@/i18n/translate";
import CollectionListing from "@/components/collections/CollectionListing";
import { collectionTabs } from "@/components/collections/collectionTabs";
import {
  filterAndSortProducts,
  parseListingParams,
} from "@/_lib/utils/productListing";
import { defaultLocale, isLocale } from "@/i18n.config";

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{
    category: string;
    subcategory: string;
    lang: string;
  }>;
}): Promise<Metadata> {
  const { category, subcategory, lang } = await params;
  const categorySlug = decodeURIComponent(category);
  const subcategorySlug = decodeURIComponent(subcategory);
  const t = await getT(lang);

  try {
    const allCategories = await getAllCategoriesWithSubcategories();
    const parentCategory = allCategories.find(
      (cat) => cat.slug === categorySlug && cat.parent_id === null,
    );

    if (!parentCategory) {
      return createMetadata({
        locale: lang,
        MetaTitle: t("collections.categoryNotFoundTitle"),
        MetaDescription: t("collections.categoryNotFoundDescription"),
        canonical: `/collections/${categorySlug}/${subcategorySlug}`,
        robots: { index: false, follow: false },
      });
    }

    const subcategories = allCategories.filter(
      (cat) => cat.parent_id === parentCategory.id,
    );
    const currentCategory = subcategories.find(
      (subcat) => subcat.slug?.toLowerCase() === subcategorySlug.toLowerCase(),
    );

    if (!currentCategory) {
      return createMetadata({
        locale: lang,
        MetaTitle: t("collections.categoryNotFoundTitle"),
        MetaDescription: t("collections.categoryNotFoundDescription"),
        canonical: `/collections/${categorySlug}/${subcategorySlug}`,
        robots: { index: false, follow: false },
      });
    }

    const name = translateCategory(
      t,
      currentCategory.slug,
      currentCategory.name,
    );
    const parentName = translateCategory(
      t,
      parentCategory.slug,
      parentCategory.name,
    );
    return createMetadata({
      locale: lang,
      MetaTitle: t("collections.subcategoryMetaTitle", {
        name,
        parent: parentName,
      }),
      MetaDescription: t("collections.subcategoryMetaDescription", { name }),
      canonical: `/collections/${categorySlug}/${subcategorySlug}`,
      OpenGraphImageUrl:
        "/storage/v1/object/public/OpenGraphImages/about-us.jpg",
    });
  } catch {
    return createMetadata({
      locale: lang,
      MetaTitle: t("common.errorTitle"),
      MetaDescription: t("common.errorLoading"),
      canonical: `/collections/${categorySlug}/${subcategorySlug}`,
      robots: { index: false, follow: false },
    });
  }
}

export default async function SubcategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{
    category: string;
    subcategory: string;
    lang: string;
  }>;
  searchParams: Promise<{
    min?: string;
    max?: string;
    size?: string;
    sort?: string;
  }>;
}) {
  const { category, subcategory, lang } = await params;
  const locale = isLocale(lang) ? lang : defaultLocale;
  const t = await getT(locale);

  const categorySlug = decodeURIComponent(category);
  const subcategorySlug = decodeURIComponent(subcategory);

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
  const currentCategory = subcategories.find(
    (subcat) => subcat.slug?.toLowerCase() === subcategorySlug.toLowerCase(),
  );
  if (!currentCategory) {
    notFound();
  }

  const products = (await getProductsByCategoryId(currentCategory.id)) ?? [];
  const visibleProducts = await translateProducts(
    filterAndSortProducts(products, parseListingParams(await searchParams)),
    locale,
  );

  const categoryName = translateCategory(
    t,
    currentCategory.slug,
    currentCategory.name,
  );
  const parentName = translateCategory(
    t,
    parentCategory.slug,
    parentCategory.name,
  );
  const schema = createCollectionPageSchema({
    locale,
    path: `/collections/${categorySlug}/${subcategorySlug}`,
    name: categoryName,
    description: t("collections.subcategoryMetaDescription", {
      name: categoryName,
    }),
    items: products.map((p) => ({
      name: p.name,
      path: `/collections/${categorySlug}/${subcategorySlug}/${p.slug}`,
      imageUrl: p.image_url?.[0] ?? undefined,
    })),
  });

  const breadcrumbItems = [
    { name: t("breadcrumbs.home"), slug: "/" },
    { name: t("breadcrumbs.collections"), slug: "/collections" },
    { name: parentName, slug: `/collections/${parentCategory.slug}` },
    {
      name: categoryName,
      slug: `/collections/${parentCategory.slug}/${currentCategory.slug}`,
    },
  ];

  return (
    <HeaderProvider forceOpaque={true} dropDownMenu={<DropDownMenu />}>
      <Schema markup={schema} />
      <CollectionListing
        t={t}
        locale={locale}
        title={categoryName}
        breadcrumbs={breadcrumbItems}
        tabs={collectionTabs(
          t,
          parentCategory,
          subcategories,
          currentCategory.id,
        )}
        products={visibleProducts ?? []}
      />
      <Footer />
    </HeaderProvider>
  );
}
