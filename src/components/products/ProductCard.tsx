"use client";

import Image from "next/image";
import Link from "@/components/LocaleLink/LocaleLink";
import { MouseEvent } from "react";
import { useWishlist } from "../providers/WishListProvider";
import { HeartSvg } from "@/svgs/hearthIcon";
import { useFormatPrice, useT } from "@/i18n/client";
import { getProductPricing } from "@/_lib/utils/discountUtil/discountUtils";
import { getStockStatus } from "@/_lib/utils/stock";
import type { ProductInDetails } from "@/_lib/types";
import { cn } from "@/_lib/utils/cn";

export function productUrl(product: ProductInDetails) {
  const category = product.categoryformen;
  return `/collections/${category?.parent?.slug ?? "all"}/${category?.slug ?? "all"}/${product.slug}`;
}

type ProductCardProps = {
  product: ProductInDetails;
  // Defaults to the product's own collection URL.
  href?: string;
  // Override the computed pricing (e.g. offers carry their own discount).
  finalPrice?: number;
  originalPrice?: number;
  priority?: boolean;
  // Heart button to remove/add the product (used on the wishlist page).
  showWishlist?: boolean;
};

// The single product tile used on every listing: collections, home swipers,
// offers, online exclusives, seasonal, wishlist, journal and drops.
export default function ProductCard({
  product,
  href,
  finalPrice,
  originalPrice,
  priority = false,
  showWishlist = false,
}: ProductCardProps) {
  const t = useT();
  const formatPrice = useFormatPrice();
  const { addToWishlist, isInWishlist } = useWishlist();

  const pricing = getProductPricing(product);
  const price = finalPrice ?? pricing.finalPrice;
  const struckPrice =
    originalPrice ?? (pricing.isDiscounted ? pricing.originalPrice : undefined);
  const isOffer =
    product.is_offer || (struckPrice !== undefined && struckPrice > price);
  const stock = getStockStatus(product.product_variants);
  const inWishlist = isInWishlist(product.id);

  const handleWishlistToggle = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    addToWishlist(product);
  };

  return (
    <Link
      href={href ?? productUrl(product)}
      className={cn(
        "group block h-full bg-white border border-vintage-green/20 hover:border-vintage-green transition-all duration-300 overflow-hidden font-serif",
      )}
    >
      <div className={cn("relative aspect-square overflow-hidden bg-gray-50")}>
        <Image
          src={product.image_url?.[0] || "/AuthClothPhoto.jpg"}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
          className={cn(
            "object-cover group-hover:scale-105 transition-transform duration-500",
          )}
          priority={priority}
          placeholder={product.blur_data_url ? "blur" : "empty"}
          blurDataURL={product.blur_data_url ?? undefined}
        />
        {isOffer && (
          <div
            className={cn(
              "absolute top-4 left-4 bg-red-600 text-white text-xs uppercase px-3 py-1.5 rounded",
            )}
          >
            {t("product.offer")}
          </div>
        )}
        {stock.isLowStock && (
          <div
            className={cn(
              "absolute bottom-4 left-4 bg-white/90 text-red-700 text-xs uppercase tracking-wider px-3 py-1.5 rounded",
            )}
          >
            {t("product.onlyLeft", { count: stock.total })}
          </div>
        )}
        {price > 0 && (
          <div
            className={cn(
              "absolute top-4 right-4 flex items-center gap-1.5 bg-white text-vintage-green px-3 py-1.5 rounded-lg text-sm font-medium shadow",
            )}
          >
            {struckPrice !== undefined && struckPrice > price && (
              <span className={cn("line-through text-gray-400 text-xs")}>
                {formatPrice(struckPrice)}
              </span>
            )}
            {formatPrice(price)}
          </div>
        )}
        {showWishlist && (
          <button
            onClick={handleWishlistToggle}
            className={cn(
              "absolute bottom-4 right-4 p-1.5 rounded-full bg-white/90 shadow cursor-pointer",
            )}
            aria-label={
              inWishlist
                ? t("product.removeFromWishlist")
                : t("product.addToWishlist")
            }
          >
            <HeartSvg
              filled={inWishlist}
              className={cn(
                "w-5 h-5 transition-colors",
                inWishlist ? "text-red-500" : "text-vintage-green",
              )}
            />
          </button>
        )}
      </div>

      <div className={cn("p-4")}>
        <h3
          className={cn(
            "text-base font-medium line-clamp-2 mb-1 text-vintage-green",
          )}
        >
          {product.name}
        </h3>
        {product.description && (
          <p className={cn("text-sm text-gray-500 line-clamp-2 mb-3")}>
            {product.description}
          </p>
        )}
        <span
          className={cn(
            "inline-flex items-center gap-1 text-sm font-medium text-gray-500 underline-offset-4 transition-colors group-hover:text-vintage-green group-hover:underline",
          )}
        >
          {t("collections.viewDetails")}
          <span
            aria-hidden="true"
            className={cn("transition-transform group-hover:translate-x-1")}
          >
            →
          </span>
        </span>
      </div>
    </Link>
  );
}
