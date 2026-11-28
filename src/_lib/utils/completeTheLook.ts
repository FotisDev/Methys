import type { ProductInDetails } from "@/_lib/types";
import type { Season } from "./season";

// What goes with what, by subcategory slug, most important first.
// A top suggests bottoms + a layer + accessories; bottoms suggest tops +
// shoes + a belt; accessories suggest the clothes they are worn with.
// Slugs that aren't listed fall back to the other subcategories of the same
// parent category.
export const COMPLETE_THE_LOOK_RULES: Record<string, string[]> = {
  // Clothing: tops
  "t-shirt": ["jeans-pants", "shorts", "jackets", "shoes", "hats"],
  shirts: ["custome-pants", "jeans-pants", "jackets", "belts", "shoes"],
  "knitwear-hoodies": [
    "jeans-pants",
    "custome-pants",
    "jackets",
    "scarves",
    "shoes",
  ],
  jackets: ["shirts", "knitwear-hoodies", "jeans-pants", "scarves", "shoes"],
  // Clothing: bottoms
  "jeans-pants": ["t-shirt", "shirts", "knitwear-hoodies", "belts", "shoes"],
  "custome-pants": ["shirts", "knitwear-hoodies", "jackets", "belts", "shoes"],
  shorts: ["t-shirt", "shirts", "hats", "shoes", "bags"],
  // Accessories
  shoes: ["jeans-pants", "custome-pants", "shorts", "t-shirt", "shirts"],
  belts: ["jeans-pants", "custome-pants", "shirts", "shoes"],
  hats: ["t-shirt", "shorts", "jackets", "bags"],
  scarves: ["jackets", "knitwear-hoodies", "hats"],
  bags: ["t-shirt", "shirts", "jackets", "shoes"],
  underwear: ["t-shirt", "jeans-pants", "shorts"],
  souvenirs: ["t-shirt", "bags", "hats"],
  // Kids
  tops: ["bottoms", "caps", "unique"],
  bottoms: ["tops", "caps", "unique"],
  caps: ["tops", "bottoms"],
  unique: ["tops", "bottoms", "caps"],
};

type Category = { id: number; slug: string | null; parent_id: number | null };

// Subcategory ids to pull suggestions from, in priority order.
export function complementaryCategoryIds(
  current: Category,
  allCategories: Category[],
): number[] {
  const idBySlug = new Map(
    allCategories
      .filter((c) => c.parent_id !== null && c.slug)
      .map((c) => [c.slug as string, c.id]),
  );
  const fromRules = (COMPLETE_THE_LOOK_RULES[current.slug ?? ""] ?? [])
    .map((slug) => idBySlug.get(slug))
    .filter((id): id is number => id !== undefined && id !== current.id);
  if (fromRules.length > 0) return fromRules;

  return allCategories
    .filter((c) => c.parent_id === current.parent_id && c.id !== current.id)
    .map((c) => c.id);
}

const seasonFlag = {
  winter: "is_winter",
  spring: "is_spring",
  summer: "is_summer",
  autumn: "is_autumn",
} as const satisfies Record<Season, keyof ProductInDetails>;

const inStock = (p: ProductInDetails) =>
  (p.product_variants ?? []).some((v) => v.quantity > 0);

function shuffle<T>(items: T[], random: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Picks the suggestions: only in-stock products, current-season pieces
// first, shuffled so it isn't always the same few, and taken in turns from
// each category (in rule order) so the look mixes bottoms, layers and shoes
// instead of showing ten pairs of trousers.
export function pickCompleteTheLook(
  candidates: ProductInDetails[],
  categoryOrder: number[],
  season: Season,
  {
    limit = 10,
    random = Math.random,
  }: { limit?: number; random?: () => number } = {},
): ProductInDetails[] {
  const flag = seasonFlag[season];
  const groups = new Map<number, ProductInDetails[]>();
  for (const p of candidates.filter(inStock)) {
    const categoryId = p.categoryformen?.id ?? -1;
    groups.set(categoryId, [...(groups.get(categoryId) ?? []), p]);
  }

  const ordered = [
    ...categoryOrder.filter((id) => groups.has(id)),
    ...[...groups.keys()].filter((id) => !categoryOrder.includes(id)),
  ].map((id) => {
    const group = shuffle(groups.get(id) ?? [], random);
    return [...group.filter((p) => p[flag]), ...group.filter((p) => !p[flag])];
  });

  const picked: ProductInDetails[] = [];
  for (let round = 0; picked.length < limit; round++) {
    const row = ordered.map((g) => g[round]).filter(Boolean);
    if (row.length === 0) break;
    picked.push(...row);
  }
  return picked.slice(0, limit);
}
