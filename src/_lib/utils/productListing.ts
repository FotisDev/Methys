import type { ProductInDetails } from "@/_lib/types";
import { getProductPricing } from "./discountUtil/discountUtils";

export const SORT_OPTIONS = ["newest", "price-asc", "price-desc"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const FILTER_SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export type ListingParams = {
  min?: number;
  max?: number;
  size?: string;
  sort: SortOption;
};

type RawParams = { min?: string; max?: string; size?: string; sort?: string };

const toNumber = (value?: string) => {
  const n = value ? Number.parseFloat(value) : Number.NaN;
  return Number.isFinite(n) ? n : undefined;
};

// Reads the collection page's ?min=&max=&size=&sort= query, ignoring junk.
export function parseListingParams(raw: RawParams = {}): ListingParams {
  const sort = SORT_OPTIONS.find((option) => option === raw.sort) ?? "newest";
  return {
    min: toNumber(raw.min),
    max: toNumber(raw.max),
    size: raw.size?.trim() || undefined,
    sort,
  };
}

const priceOf = (p: ProductInDetails) => getProductPricing(p).finalPrice;
const addedAt = (p: ProductInDetails) =>
  p.created_at ? Date.parse(p.created_at) : p.id;

// Filters by price (the price the shopper pays) and in-stock size, then sorts.
export function filterAndSortProducts(
  products: ProductInDetails[],
  { min, max, size, sort }: ListingParams,
): ProductInDetails[] {
  const filtered = products.filter((p) => {
    const price = priceOf(p);
    if (min !== undefined && price < min) return false;
    if (max !== undefined && price > max) return false;
    if (
      size &&
      !(p.product_variants ?? []).some(
        (v) => v.size === size && v.quantity > 0,
      )
    ) {
      return false;
    }
    return true;
  });

  const compare: Record<
    SortOption,
    (a: ProductInDetails, b: ProductInDetails) => number
  > = {
    newest: (a, b) => addedAt(b) - addedAt(a),
    "price-asc": (a, b) => priceOf(a) - priceOf(b),
    "price-desc": (a, b) => priceOf(b) - priceOf(a),
  };
  return filtered.sort(compare[sort]);
}
