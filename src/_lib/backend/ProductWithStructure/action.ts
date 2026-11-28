import { supabasePublic } from "@/_lib/supabase/client";
import { ProductInDetails } from "@/_lib/types";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { getSeason } from "@/_lib/utils/season";
import { pickCompleteTheLook } from "@/_lib/utils/completeTheLook";

export const getProductsWithStructure = unstable_cache(
  async (): Promise<ProductInDetails[] | null> => {
    const { data, error } = await supabasePublic
      .from("products")
      .select(
        `
      id,
      name,
      slug,
      price,
      description,
      size_description,
      product_details,
      image_url,
      is_offer,
      categoryformen:category_men_id!inner (
        id,
        name,
        slug,
        parent:parent_id!inner (
          id,
          name,
          slug
        )
      ),
      product_variants (
        size,
        price,
        quantity
      )
    `,
      )
      .overrideTypes<ProductInDetails[], { merge: false }>();

    if (error) {
      console.error("Supabase error:", error.message);
      return null;
    }

    if (!data || data.length === 0) {
      return [];
    }

    return data;
  },
  ["all-products"],
  {
    revalidate: 3600,
    tags: ["products", "products-with-structure"],
  },
);

// Per-category list for collection pages. Keeps cache entries small (the full
// catalog can exceed the 2 MB data-cache limit) and avoids loading every product
// just to filter in JS.
export const getProductsByCategoryId = cache(
  unstable_cache(
    async (categoryId: number): Promise<ProductInDetails[] | null> => {
      const { data, error } = await supabasePublic
        .from("products")
        .select(
          `id,name,slug,price,description,size_description,product_details,image_url,is_offer,created_at,
          categoryformen:category_men_id!inner(id,name,slug,
          parent:parent_id!inner(id,name,slug)),
          product_variants(size,price,quantity)`,
        )
        .eq("category_men_id", categoryId)
        .overrideTypes<ProductInDetails[], { merge: false }>();

      if (error) {
        console.error("Supabase error:", error.message);
        return null;
      }
      return data ?? [];
    },
    ["products-by-category"],
    { revalidate: 3600, tags: ["products"] },
  ),
);

// All products of several subcategories (e.g. every clothing subcategory for
// /collections/clothing). Reuses the per-category cache.
export async function getProductsByCategoryIds(
  categoryIds: number[],
): Promise<ProductInDetails[]> {
  const lists = await Promise.all(
    categoryIds.map((id) => getProductsByCategoryId(id)),
  );
  const seen = new Set<number>();
  return lists
    .flatMap((list) => list ?? [])
    .filter((p) => !seen.has(p.id) && seen.add(p.id));
}

function createSeasonalFetcher(column: string, cacheKey: string, tag: string) {
  return unstable_cache(
    async (): Promise<ProductInDetails[] | null> => {
      const { data, error } = await supabasePublic
        .from("products")
        .select(
          `id,name,slug,price,description,size_description,product_details,image_url,is_offer,${column},
          categoryformen:category_men_id!inner(id,name,slug,
          parent:parent_id!inner(id,name,slug)),
          product_variants(size,price,quantity)`,
        )
        .eq(column, true)
        .limit(7)
        .overrideTypes<ProductInDetails[], { merge: false }>();

      if (error) {
        console.error("supabase error", error.message);
        return null;
      }
      return data ?? [];
    },
    [cacheKey],
    { revalidate: 3600, tags: ["products", tag] },
  );
}

export const ProductBySpringSeason = createSeasonalFetcher(
  "is_spring",
  "products-spring",
  "products-by-spring-season",
);
export const ProductByWinterSeason = createSeasonalFetcher(
  "is_winter",
  "products-winter",
  "products-by-winter-season",
);
export const ProductByAutumnSeason = createSeasonalFetcher(
  "is_autumn",
  "products-autumn",
  "products-by-autumn-season",
);
export const ProductBySummerSeason = createSeasonalFetcher(
  "is_summer",
  "products-summer",
  "products-by-summer-season",
);

// Products of the season we are in now (see getSeason).
export async function ProductByCurrentSeason() {
  const fetchers = {
    winter: ProductByWinterSeason,
    spring: ProductBySpringSeason,
    summer: ProductBySummerSeason,
    autumn: ProductByAutumnSeason,
  };
  return fetchers[getSeason()]();
}

// The most recently added products, for the "New Arrivals" shelf on the
// home page. Updates by itself whenever a new product is uploaded.
export const ProductNewArrivals = unstable_cache(
  async (): Promise<ProductInDetails[] | null> => {
    const { data, error } = await supabasePublic
      .from("products")
      .select(
        `id,name,slug,price,description,size_description,product_details,image_url,is_offer,
        categoryformen:category_men_id!inner(id,name,slug,
        parent:parent_id!inner(id,name,slug)),
        product_variants(size,price,quantity)`,
      )
      .order("created_at", { ascending: false })
      .limit(7)
      .overrideTypes<ProductInDetails[], { merge: false }>();

    if (error) {
      console.error("supabase error", error.message);
      return null;
    }
    return data ?? [];
  },
  ["products-new-arrivals"],
  { revalidate: 3600, tags: ["products", "products-new-arrivals"] },
);

export const fetchOnlineExclusive = unstable_cache(
  async (): Promise<ProductInDetails[] | null> => {
    const { data, error } = await supabasePublic
      .from("products")
      .select(
        `id,name,slug,price,description,size_description,product_details,image_url,
      categoryformen:category_men_id!inner(id,name,slug,
      parent:parent_id!inner(id,name,slug)),
      product_variants(size,price,quantity)`,
      )
      .eq("online_exclusive", true)
      .overrideTypes<ProductInDetails[], { merge: false }>();

    if (error) {
      console.error("supabase error", error.message);
    }
    if (!data || data.length === 0) {
      return [];
    }
    return data;
  },
  ["products-online-exclusive"],
  {
    revalidate: 3600,
    tags: ["products", "fetch-online-exclusive"],
  },
);

const PRODUCT_CARD_SELECT = `id,name,slug,price,description,size_description,product_details,image_url,is_offer,
  categoryformen:category_men_id!inner(id,name,slug,
  parent:parent_id!inner(id,name,slug)),
  product_variants(size,price,quantity)`;

// Candidate pool for "Complete the look" (cached). pickCompleteTheLook ranks
// and shuffles it on every page render (the product page re-renders every
// 10 minutes), so the suggestions rotate instead of always being the same.
const getLookCandidates = unstable_cache(
  async (
    categoryIds: number[],
    excludeProductId: number,
  ): Promise<ProductInDetails[]> => {
    if (categoryIds.length === 0) return [];
    const { data, error } = await supabasePublic
      .from("products")
      .select(`${PRODUCT_CARD_SELECT},is_winter,is_spring,is_summer,is_autumn`)
      .in("category_men_id", categoryIds)
      .neq("id", excludeProductId)
      .limit(80)
      .overrideTypes<ProductInDetails[], { merge: false }>();
    if (error) {
      console.error("Complete the look:", error.message);
      return [];
    }
    return data ?? [];
  },
  ["complete-the-look-candidates"],
  { revalidate: 3600, tags: ["products"] },
);

// "Complete the look": pieces that go with the product (see
// COMPLETE_THE_LOOK_RULES), in stock, current season first. When there are
// fewer than 4, tops up from the fallback categories (same subcategory and
// its siblings).
export async function getCompleteTheLook(
  look: { categoryIds: number[]; fallbackCategoryIds: number[] },
  excludeProductId: number,
): Promise<ProductInDetails[]> {
  const LIMIT = 10;
  const season = getSeason();
  const picked = pickCompleteTheLook(
    await getLookCandidates(look.categoryIds, excludeProductId),
    look.categoryIds,
    season,
    { limit: LIMIT },
  );
  if (picked.length >= 4 || look.fallbackCategoryIds.length === 0) {
    return picked;
  }

  const seen = new Set(picked.map((p) => p.id));
  const extra = pickCompleteTheLook(
    (
      await getLookCandidates(look.fallbackCategoryIds, excludeProductId)
    ).filter((p) => !seen.has(p.id)),
    look.fallbackCategoryIds,
    season,
    { limit: LIMIT - picked.length },
  );
  return [...picked, ...extra];
}

// Products for journal posts and drops, in the order given.
export const getProductsByIds = unstable_cache(
  async (ids: number[]): Promise<ProductInDetails[]> => {
    if (ids.length === 0) return [];
    const { data, error } = await supabasePublic
      .from("products")
      .select(PRODUCT_CARD_SELECT)
      .in("id", ids)
      .overrideTypes<ProductInDetails[], { merge: false }>();
    if (error) {
      console.error("Products by ids:", error.message);
      return [];
    }
    const byId = new Map((data ?? []).map((p) => [p.id, p]));
    return ids.flatMap((id) => byId.get(id) ?? []);
  },
  ["products-by-ids"],
  { revalidate: 3600, tags: ["products"] },
);
