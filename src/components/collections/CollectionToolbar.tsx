"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useT } from "@/i18n/client";
import { translateCount } from "@/i18n/translate";
import {
  FILTER_SIZES,
  SORT_OPTIONS,
  type SortOption,
} from "@/_lib/utils/productListing";
import { cn } from "@/_lib/utils/cn";

const sortLabelKey = {
  newest: "filters.sortNewest",
  "price-asc": "filters.sortPriceAsc",
  "price-desc": "filters.sortPriceDesc",
} as const satisfies Record<SortOption, string>;

// Sticky bar above a product grid: sort, a collapsible filter panel (price,
// size) and the product count. Everything lives in the URL (?sort=&min=&max=
// &size=) so filtered pages can be shared and the server does the filtering.
export default function CollectionToolbar({ count }: { count: number }) {
  const t = useT();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const sort = (searchParams.get("sort") as SortOption | null) ?? "newest";
  const [draft, setDraft] = useState({
    min: searchParams.get("min") ?? "",
    max: searchParams.get("max") ?? "",
    size: searchParams.get("size") ?? "",
  });
  const activeFilters = ["min", "max", "size"].filter((key) =>
    searchParams.get(key),
  ).length;

  const navigate = (changes: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value && !(key === "sort" && value === "newest")) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }
    const query = params.toString();
    startTransition(() => {
      router.push(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  };

  const applyFilters = () => {
    navigate(draft);
    setOpen(false);
  };

  const clearFilters = () => {
    setDraft({ min: "", max: "", size: "" });
    navigate({ min: "", max: "", size: "" });
  };

  return (
    <div
      className={cn(
        "sticky top-[max(3.3333vw,3rem)] z-20 bg-white border-y border-gray-aca/30 text-xs uppercase tracking-wider",
        isPending && "opacity-70",
      )}
    >
      <div className={cn("flex items-center gap-4 px-4 sm:px-6 h-11")}>
        <label className={cn("flex items-center gap-1.5")}>
          <span className={cn("sr-only")}>{t("filters.sort")}</span>
          <select
            value={sort}
            onChange={(e) => navigate({ sort: e.target.value })}
            className={cn(
              "bg-transparent uppercase tracking-wider cursor-pointer focus:outline-none",
            )}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {t(sortLabelKey[option])}
              </option>
            ))}
          </select>
        </label>

        <span className={cn("h-4 w-px bg-gray-aca/50")} aria-hidden="true" />

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className={cn("flex items-center gap-2 uppercase cursor-pointer")}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="17" x2="20" y2="17" />
            <circle cx="9" cy="7" r="2" fill="white" />
            <circle cx="15" cy="17" r="2" fill="white" />
          </svg>
          {open ? t("filters.hide") : t("filters.show")}
          {activeFilters > 0 && ` (${activeFilters})`}
        </button>

        {activeFilters > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className={cn(
              "hidden sm:inline text-gray-500 underline underline-offset-4 uppercase cursor-pointer",
            )}
          >
            {t("filters.clearAll")}
          </button>
        )}

        <span className={cn("ml-auto text-gray-500")}>
          {translateCount(t, "collections.productCount", count)}
        </span>
      </div>

      {open && (
        <div
          className={cn(
            "border-t border-gray-aca/30 px-4 sm:px-6 py-5 flex flex-col md:flex-row md:items-end gap-6 normal-case tracking-normal",
          )}
        >
          <fieldset>
            <legend
              className={cn("text-[10px] uppercase tracking-widest mb-2")}
            >
              {t("filters.price")}
            </legend>
            <div className={cn("flex gap-2")}>
              {(["min", "max"] as const).map((key) => (
                <input
                  key={key}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  placeholder={
                    key === "min" ? t("filters.priceFrom") : t("filters.priceTo")
                  }
                  value={draft[key]}
                  onChange={(e) =>
                    setDraft({ ...draft, [key]: e.target.value })
                  }
                  className={cn(
                    "w-28 h-9 px-3 border border-gray-300 text-sm focus:outline-none focus:border-vintage-green",
                  )}
                />
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend
              className={cn("text-[10px] uppercase tracking-widest mb-2")}
            >
              {t("filters.size")}
            </legend>
            <div className={cn("flex flex-wrap gap-1")}>
              {FILTER_SIZES.map((size) => {
                const active = draft.size === size;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setDraft({ ...draft, size: active ? "" : size })
                    }
                    className={cn(
                      "min-w-9 h-9 px-2 border text-xs transition-colors cursor-pointer",
                      active
                        ? "bg-vintage-green text-white border-vintage-green"
                        : "border-gray-300 hover:border-vintage-green",
                    )}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className={cn("flex gap-3 md:ml-auto")}>
            <button
              type="button"
              onClick={clearFilters}
              disabled={isPending}
              className={cn(
                "h-9 px-4 text-xs uppercase tracking-wider underline underline-offset-4 cursor-pointer",
              )}
            >
              {t("filters.clear")}
            </button>
            <button
              type="button"
              onClick={applyFilters}
              disabled={isPending}
              className={cn(
                "h-9 px-6 bg-vintage-green text-white text-xs uppercase tracking-wider hover:opacity-90 cursor-pointer",
              )}
            >
              {isPending ? t("common.loading") : t("filters.apply")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
