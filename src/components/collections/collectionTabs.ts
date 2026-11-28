import { translateCategory, type Translator } from "@/i18n/translate";
import type { CollectionTab } from "./CollectionListing";

type Category = { id: number; slug: string; name: string };

// "View all" + one tab per subcategory. activeId null = "View all".
export function collectionTabs(
  t: Translator,
  parent: Category,
  subcategories: Category[],
  activeId: number | null,
): CollectionTab[] {
  const base = `/collections/${parent.slug}`;
  return [
    { label: t("collections.viewAll"), href: base, active: activeId === null },
    ...subcategories.map((sub) => ({
      label: translateCategory(t, sub.slug, sub.name),
      href: `${base}/${sub.slug}`,
      active: sub.id === activeId,
    })),
  ];
}
