import { describe, expect, it } from "vitest";
import type { ProductInDetails } from "@/_lib/types";
import {
  COMPLETE_THE_LOOK_RULES,
  complementaryCategoryIds,
  pickCompleteTheLook,
} from "./completeTheLook";

const categories = [
  { id: 1, slug: "clothing", parent_id: null },
  { id: 2, slug: "accessories", parent_id: null },
  { id: 4, slug: "shirts", parent_id: 1 },
  { id: 5, slug: "jackets", parent_id: 1 },
  { id: 7, slug: "custome-pants", parent_id: 1 },
  { id: 9, slug: "jeans-pants", parent_id: 1 },
  { id: 14, slug: "belts", parent_id: 2 },
  { id: 15, slug: "shoes", parent_id: 2 },
  { id: 40, slug: "new-thing", parent_id: 2 },
];

function product(
  id: number,
  categoryId: number,
  extra: Partial<ProductInDetails> = {},
): ProductInDetails {
  return {
    id,
    name: `p${id}`,
    slug: `p${id}`,
    price: 10,
    description: null,
    image_url: null,
    categoryformen: { id: categoryId, name: "", slug: null, parent: null },
    product_variants: [{ size: "M", price: null, quantity: 1 }],
    size_description: "",
    product_details: "",
    ...extra,
  };
}

// Deterministic "random" so shuffling keeps the input order.
const noShuffle = () => 0.999;

describe("complementaryCategoryIds", () => {
  it("follows the rules, across parent categories, in order", () => {
    // shirts -> custome-pants, jeans-pants, jackets, belts, shoes
    expect(complementaryCategoryIds(categories[2], categories)).toEqual([
      7, 9, 5, 14, 15,
    ]);
  });

  it("falls back to sibling subcategories for slugs without a rule", () => {
    expect(complementaryCategoryIds(categories[8], categories)).toEqual([
      14, 15,
    ]);
  });

  it("only suggests categories that have rules themselves (no typos)", () => {
    const known = new Set(Object.keys(COMPLETE_THE_LOOK_RULES));
    for (const targets of Object.values(COMPLETE_THE_LOOK_RULES)) {
      for (const slug of targets) expect(known).toContain(slug);
    }
  });
});

describe("pickCompleteTheLook", () => {
  it("drops out-of-stock products", () => {
    const soldOut = product(1, 7, {
      product_variants: [{ size: "M", price: null, quantity: 0 }],
    });
    const picked = pickCompleteTheLook(
      [soldOut, product(2, 7)],
      [7],
      "winter",
      {
        random: noShuffle,
      },
    );
    expect(picked.map((p) => p.id)).toEqual([2]);
  });

  it("puts current-season pieces first within a category", () => {
    const picked = pickCompleteTheLook(
      [product(1, 7), product(2, 7, { is_winter: true })],
      [7],
      "winter",
      { random: noShuffle },
    );
    expect(picked.map((p) => p.id)).toEqual([2, 1]);
  });

  it("takes products in turns from each category, in rule order", () => {
    const picked = pickCompleteTheLook(
      [
        product(1, 7),
        product(2, 7),
        product(3, 7),
        product(4, 15),
        product(5, 5),
      ],
      [5, 7, 15],
      "summer",
      { random: noShuffle },
    );
    expect(picked.map((p) => p.categoryformen?.id)).toEqual([5, 7, 15, 7, 7]);
  });

  it("respects the limit", () => {
    const many = Array.from({ length: 20 }, (_, i) => product(i + 1, 7));
    expect(
      pickCompleteTheLook(many, [7], "autumn", { limit: 10 }),
    ).toHaveLength(10);
  });
});
