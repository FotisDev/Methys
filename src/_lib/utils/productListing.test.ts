import { describe, expect, it } from "vitest";
import type { ProductInDetails } from "@/_lib/types";
import { filterAndSortProducts, parseListingParams } from "./productListing";

function product(
  id: number,
  price: number,
  extra: Partial<ProductInDetails> = {},
): ProductInDetails {
  return {
    id,
    name: `p${id}`,
    slug: `p${id}`,
    price,
    description: null,
    image_url: null,
    categoryformen: null,
    product_variants: [{ size: "M", price: null, quantity: 1 }],
    size_description: "",
    product_details: "",
    ...extra,
  };
}

describe("parseListingParams", () => {
  it("defaults to newest with no filters", () => {
    expect(parseListingParams()).toEqual({
      min: undefined,
      max: undefined,
      size: undefined,
      sort: "newest",
    });
  });

  it("ignores unknown sorts and non-numeric prices", () => {
    expect(
      parseListingParams({ sort: "cheapest", min: "abc", max: "50", size: "L" }),
    ).toEqual({ min: undefined, max: 50, size: "L", sort: "newest" });
  });
});

describe("filterAndSortProducts", () => {
  const products = [
    product(1, 30, { created_at: "2026-01-01T00:00:00Z" }),
    product(2, 10, {
      created_at: "2026-03-01T00:00:00Z",
      product_variants: [{ size: "L", price: null, quantity: 0 }],
    }),
    product(3, 20, { created_at: "2026-02-01T00:00:00Z" }),
  ];
  const ids = (list: ProductInDetails[]) => list.map((p) => p.id);

  it("sorts newest first", () => {
    expect(ids(filterAndSortProducts(products, parseListingParams()))).toEqual([
      2, 3, 1,
    ]);
  });

  it("sorts by price both ways", () => {
    expect(
      ids(filterAndSortProducts(products, parseListingParams({ sort: "price-asc" }))),
    ).toEqual([2, 3, 1]);
    expect(
      ids(filterAndSortProducts(products, parseListingParams({ sort: "price-desc" }))),
    ).toEqual([1, 3, 2]);
  });

  it("filters by price range", () => {
    expect(
      ids(filterAndSortProducts(products, parseListingParams({ min: "15", max: "25" }))),
    ).toEqual([3]);
  });

  it("filters by size that is in stock", () => {
    expect(
      ids(filterAndSortProducts(products, parseListingParams({ size: "L" }))),
    ).toEqual([]);
    expect(
      ids(filterAndSortProducts(products, parseListingParams({ size: "M" }))),
    ).toEqual([3, 1]);
  });

  it("does not mutate the input", () => {
    const copy = [...products];
    filterAndSortProducts(products, parseListingParams({ sort: "price-asc" }));
    expect(products).toEqual(copy);
  });
});
