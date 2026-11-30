"use server";

import { localizePath } from "@/_lib/localizePath";
import { CartItem } from "@/components/providers/CartProvider";
import { createSupabaseServerClient } from "@/_lib/supabase/server";
import Stripe from "stripe";
import { getStripe } from "@/_lib/backend/stripe/client";
import { isLocale } from "@/i18n.config";
import { getProductPricing } from "@/_lib/utils/discountUtil/discountUtils";
import { getShipping } from "@/_lib/utils/shipping";
import { getT } from "@/i18n/server";
import { env } from "@/env";
import { packMetadata } from "@/_lib/utils/stripeMetadata";
import { findStockProblem } from "@/_lib/utils/stock";

interface ShippingInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
}

export async function createCheckoutSession(
  cartItems: CartItem[],
  shippingInfo: ShippingInfo,
  locale: string,
  promotionCodeId?: string,
): Promise<{ url: string | null; outOfStock?: string }> {
  const supabase = await createSupabaseServerClient();
  // Prices come from the database, never from the client's cart (localStorage
  // can be edited). getProductPricing is the same helper the storefront uses.
  const [
    {
      data: { user },
    },
    { data: products, error: productsError },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("products")
      .select(
        "id, name, price, image_url, is_offer, product_variants (size, price, quantity)",
      )
      .in(
        "id",
        cartItems.map((item) => item.id),
      ),
  ]);

  if (productsError || !products) {
    throw new Error("Could not load products for checkout");
  }

  const productsById = new Map(products.map((p) => [p.id, p]));

  // Someone may have bought the last one since this cart was filled.
  const stockProblem = findStockProblem(cartItems, productsById);
  if (stockProblem) return { url: null, outOfStock: stockProblem };

  const lineItems = cartItems.map((item) => {
    const product = productsById.get(item.id);
    if (!product) {
      throw new Error(`Product ${item.id} is no longer available`);
    }
    const { finalPrice } = getProductPricing(product, item.selectedSize);
    return {
      price_data: {
        currency: "eur",
        product_data: {
          name: item.selectedSize
            ? `${product.name} (${item.selectedSize})`
            : product.name,
          images: (Array.isArray(product.image_url)
            ? product.image_url
            : []
          ).slice(0, 8),
        },
        unit_amount: Math.round(finalPrice * 100),
      },
      quantity: Math.max(1, Math.floor(item.quantity ?? 1)),
    };
  });

  // Same rule the cart shows: subtotal (before discount codes) from DB prices.
  const subtotal = lineItems.reduce(
    (sum, li) => sum + li.price_data.unit_amount * li.quantity,
    0,
  );
  const shipping = getShipping(subtotal / 100);
  const t = await getT(locale);

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    // All site locales (en, el, da, de) are supported by Stripe Checkout.
    locale: (isLocale(locale)
      ? locale
      : "auto") as Stripe.Checkout.SessionCreateParams.Locale,
    customer_email: shippingInfo.email,
    line_items: lineItems,
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: {
            amount: Math.round(shipping.fee * 100),
            currency: "eur",
          },
          display_name: shipping.isFree
            ? t("shipping.free")
            : t("shipping.standard"),
          delivery_estimate: { maximum: { unit: "day", value: 7 } },
        },
      },
    ],
    ...(promotionCodeId
      ? { discounts: [{ promotion_code: promotionCodeId }] }
      : {}),
    // Kept small: Stripe caps each value at 500 characters. The webhook rebuilds
    // names, prices and images from the database and Stripe's line items.
    metadata: {
      ...(user?.id && { user_id: user.id }),
      locale: isLocale(locale) ? locale : "en",
      ...packMetadata("shipping", shippingInfo),
      ...packMetadata(
        "cart",
        cartItems.map((i) => ({
          id: i.id,
          size: i.selectedSize,
          quantity: Math.max(1, Math.floor(i.quantity ?? 1)),
        })),
      ),
      ...(promotionCodeId && { promotion_code_id: promotionCodeId }),
    },
    success_url: `${env.NEXT_PUBLIC_SITE_URL}${localizePath("/success", locale)}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.NEXT_PUBLIC_SITE_URL}${localizePath("/canceled", locale)}`,
  });

  return { url: session.url };
}

export async function validateDiscountCode(code: string) {
  const result = await getStripe().promotionCodes.list({
    code,
    active: true,
    limit: 1,
    expand: ["data.promotion.coupon"],
  });

  const promotionCode = result.data[0];
  if (!promotionCode) return null;

  const coupon = promotionCode.promotion.coupon;

  if (!coupon || typeof coupon === "string") return null;

  if (!coupon.valid) return null;

  return {
    id: promotionCode.id,
    code: promotionCode.code,
    percentOff: coupon.percent_off ?? undefined,
    amountOff: coupon.amount_off ? coupon.amount_off / 100 : undefined,
  };
}
