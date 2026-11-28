"use client";

import { Swiper, SwiperSlide } from "swiper/react";
// import { Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { ProductInDetails } from "@/_lib/types";
import ProductCard from "../products/ProductCard";
import QuickShopCard from "../products/QuickShopCard";
import { cn } from "@/_lib/utils/cn";

export type CardStyle = "standard" | "quickShop";

interface Props {
  items: ProductInDetails[];
  // "quickShop": tile with sizes, add to cart and wishlist (home page and
  // the product page carousels, so shoppers can add without leaving).
  // "standard": the shared ProductCard used on every other listing.
  cardStyle?: CardStyle;
}

export default function SwiperComponent({
  items,
  cardStyle = "standard",
}: Props) {
  const isQuickShop = cardStyle === "quickShop";
  return (
    <Swiper
      spaceBetween={isQuickShop ? 1 : 12}
      slidesPerView={5}
      navigation
      pagination={{ clickable: true }}
      modules={[]}
      className={cn("w-full")}
      breakpoints={{
        100: { slidesPerView: 2 },
        200: { slidesPerView: 2 },
        300: { slidesPerView: 2 },
        400: { slidesPerView: 2 },
        560: { slidesPerView: 2 },
        768: { slidesPerView: 3 },
        1024: { slidesPerView: 4 },
        1200: { slidesPerView: 5 },
      }}
    >
      {items.map((item, index) => (
        <SwiperSlide key={item.id} className={cn(!isQuickShop && "!h-auto")}>
          {isQuickShop ? (
            <QuickShopCard item={item} priority={index < 2} />
          ) : (
            <ProductCard product={item} priority={index < 2} />
          )}
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
