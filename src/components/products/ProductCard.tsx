"use client";

import Image from "next/image";
import Link from "@/components/LocaleLink/LocaleLink";
import { MouseEvent, useEffect, useState } from "react";
import { useCart } from "../providers/CartProvider";
import { useWishlist } from "../providers/WishListProvider";
import { HeartSvg } from "@/svgs/hearthIcon";
import CartSvg from "@/svgs/cartSvg";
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
  // Override the computed pricing (offers carry their own discount).
  finalPrice?: number;
  originalPrice?: number;
  priority?: boolean;
};

const stop = (e: MouseEvent) => {
  e.preventDefault();
  e.stopPropagation();
};

// The one product tile used everywhere (collections, home and product page
// carousels, offers, wishlist, journal…). Mostly photo: the second photo
// shows on hover, and a size bar at the bottom adds straight to the cart, so
// shoppers don't have to leave the page. Clicking anywhere else opens the
// product.
export default function ProductCard({
  product,
  href,
  finalPrice,
  originalPrice,
  priority = false,
}: ProductCardProps) {
  const t = useT();
  const formatPrice = useFormatPrice();
  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist } = useWishlist();
  // Touch screens have no hover: the bag button opens the size bar instead.
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  // The size just added ("" when the product has no sizes), for feedback.
  const [added, setAdded] = useState<string | null>(null);

  useEffect(() => {
    if (added === null) return;
    const timer = setTimeout(() => {
      setAdded(null);
      setQuickAddOpen(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, [added]);

  const pricing = getProductPricing(product);
  const price = finalPrice ?? pricing.finalPrice;
  const struckPrice =
    originalPrice ?? (pricing.isDiscounted ? pricing.originalPrice : undefined);
  const isDiscounted = struckPrice !== undefined && struckPrice > price;
  const variants = product.product_variants ?? [];
  const availableSizes = variants
    .filter((v) => v.quantity > 0)
    .map((v) => v.size);
  const soldOut = variants.length > 0 && availableSizes.length === 0;
  const stock = getStockStatus(variants);
  const inWishlist = isInWishlist(product.id);

  const mainImage = product.image_url?.[0] || "/AuthClothPhoto.jpg";
  const hoverImage = product.image_url?.[1];

  const handleAdd = (e: MouseEvent, size?: string) => {
    stop(e);
    addToCart(product, size);
    setAdded(size ?? "");
  };

  const handleWishlist = (e: MouseEvent) => {
    stop(e);
    addToWishlist(product);
  };

  return (
    <Link
      href={href ?? productUrl(product)}
      className={cn("group block font-serif text-vintage-green")}
    >
      <div className={cn("relative aspect-[3/4] overflow-hidden bg-[#f5f4f0]")}>
        <Image
          src={mainImage}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={cn(
            "object-cover transition-opacity duration-500",
            hoverImage && "md:group-hover:opacity-0",
          )}
          priority={priority}
          placeholder={product.blur_data_url ? "blur" : "empty"}
          blurDataURL={product.blur_data_url ?? undefined}
        />
        {hoverImage && (
          <Image
            src={hoverImage}
            alt=""
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={cn(
              "object-cover opacity-0 transition-opacity duration-500 md:group-hover:opacity-100",
            )}
          />
        )}

        {/* Badges: small text, not boxes. */}
        <div
          className={cn(
            "absolute top-2 left-2 flex flex-col items-start gap-1 text-[10px] uppercase tracking-widest",
          )}
        >
          {isDiscounted && (
            <span className={cn("bg-white/90 px-1.5 py-0.5")}>
              {t("product.offer")}
            </span>
          )}
          {soldOut ? (
            <span className={cn("bg-white/90 px-1.5 py-0.5 text-gray-500")}>
              {t("product.soldOut")}
            </span>
          ) : (
            stock.isLowStock && (
              <span className={cn("bg-white/90 px-1.5 py-0.5 text-red-700")}>
                {t("product.onlyLeft", { count: stock.total })}
              </span>
            )
          )}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          className={cn("absolute top-1.5 right-1.5 p-1.5 cursor-pointer")}
          aria-label={
            inWishlist
              ? t("product.removeFromWishlist")
              : t("product.addToWishlist")
          }
        >
          <HeartSvg
            filled={inWishlist}
            className={cn(
              "w-5 h-5 drop-shadow-sm transition-colors",
              inWishlist
                ? "text-red-500"
                : "text-vintage-green/70 hover:text-red-400",
            )}
          />
        </button>

        {/* Quick add: on hover (desktop) or after tapping the bag (touch). */}
        {!soldOut && (
          <>
            <div
              className={cn(
                "absolute inset-x-0 bottom-0 bg-white/95 px-3 py-2.5 transition-all duration-300",
                quickAddOpen || added !== null
                  ? "translate-y-0 opacity-100"
                  : "translate-y-full opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100",
              )}
            >
              {added !== null ? (
                <p className={cn("text-xs text-center")}>
                  ✓ {t("product.addedToCartShort")}
                </p>
              ) : availableSizes.length > 0 ? (
                <>
                  <p
                    className={cn(
                      "text-[10px] uppercase tracking-widest text-gray-500 mb-1.5",
                    )}
                  >
                    {t("product.quickAdd")}
                  </p>
                  <div className={cn("flex flex-wrap gap-1")}>
                    {availableSizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={(e) => handleAdd(e, size)}
                        className={cn(
                          "min-w-8 h-8 px-2 border border-vintage-green/30 text-xs hover:bg-vintage-green hover:text-white hover:border-vintage-green transition-colors cursor-pointer",
                        )}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={(e) => handleAdd(e)}
                  className={cn(
                    "w-full h-8 text-xs uppercase tracking-widest hover:underline underline-offset-4 cursor-pointer",
                  )}
                >
                  {t("common.addToCart")}
                </button>
              )}
            </div>

            {!quickAddOpen && added === null && (
              <button
                type="button"
                onClick={(e) => {
                  stop(e);
                  setQuickAddOpen(true);
                }}
                className={cn(
                  "md:hidden absolute bottom-2 right-2 p-2 bg-white/90 rounded-full",
                )}
                aria-label={t("product.quickAdd")}
              >
                <CartSvg className={cn("w-4 h-4")} />
              </button>
            )}
          </>
        )}
      </div>

      <div className={cn("pt-2 pb-4 px-2")}>
        <div className={cn("flex items-baseline justify-between gap-3")}>
          <h3 className={cn("text-sm line-clamp-1")}>{product.name}</h3>
          <p className={cn("text-sm shrink-0 flex items-baseline gap-1.5")}>
            {isDiscounted && (
              <span className={cn("line-through text-gray-400 text-xs")}>
                {formatPrice(struckPrice)}
              </span>
            )}
            <span className={cn(isDiscounted && "text-red-700")}>
              {formatPrice(price)}
            </span>
          </p>
        </div>
        {product.size_description && (
          <p className={cn("text-xs text-gray-500 mt-0.5 line-clamp-1")}>
            {product.size_description}
          </p>
        )}
      </div>
    </Link>
  );
}
