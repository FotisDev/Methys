"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "@/components/LocaleLink/LocaleLink";
import { PAGE_URLS } from "@/_lib/constants";
import CartSvg from "@/svgs/cartSvg";
import WishlistSidebar from "../SideBars/wishListSideBar";
import { useHeaderContext } from "../providers/HeaderProvider";
import LogoutButton from "../buttons/LogoutButton";
import { useAuth } from "../providers/AuthProvider";
// import BulletButtonSideBar from "../SideBars/BulletButton";
import LanguageSwitcher from "../LanguageSwitch/LanguageSwitch";
import CartSideBar from "../SideBars/cartSideBar";
import { useShoppingCartHook } from "../hooks/shoppingCartHook";
import { useWishlistHook } from "../hooks/wishListHook";
import { useT } from "@/i18n/client";
import { cn } from "@/_lib/utils/cn";

const Menu = ({ dropDownMenu }: { dropDownMenu: React.ReactNode }) => {
  const t = useT();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { forceOpaque: forceOpaqueFromContext } = useHeaderContext();
  const [showClothes, setShowClothes] = useState(false);
  const [showBulletMenu, setShowBulletMenu] = useState(false);
  const [isNavbarHovered, setIsNavbarHovered] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const clothesModalRef = useRef<HTMLDivElement | null>(null);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);

  // const cartItemCount = getCartItemsCount
  //   ? getCartItemsCount()
  //   : cart.reduce((sum, item) => sum + (item?.quantity || 0), 0);

  const { isWishlistOpen, wishlistCount, toggleWishlist, closeWishlist } =
    useWishlistHook();

  const {
    isShoppingCartOpen,
    ShoppingCartCount,
    toggleShoppingCart,
    closeShoppingCart,
  } = useShoppingCartHook();

  const navLinks = [
    { id: "about", href: PAGE_URLS.ABOUT, label: t("nav.about") },
    { id: "shop", href: PAGE_URLS.PRODUCTS, label: t("nav.shop") },
    { id: "drops", href: PAGE_URLS.DROPS, label: t("nav.drops") },
    { id: "journal", href: PAGE_URLS.JOURNAL, label: t("nav.journal") },
    ...(!isAuthLoading && isAuthenticated
      ? [{ id: "offers", href: PAGE_URLS.OFFERS, label: t("nav.offers") }]
      : []),
  ];

  const getValidImage = (imageUrl: string | undefined) => {
    if (!imageUrl || imageUrl === "null" || imageUrl === "undefined") {
      return "/images/placeholder.jpg";
    }
    if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
      return imageUrl;
    }
    if (imageUrl.startsWith("/")) {
      return imageUrl;
    }
    return `/images/${imageUrl}`;
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        showBulletMenu &&
        menuRef.current &&
        !menuRef.current.contains(target) &&
        toggleButtonRef.current &&
        !toggleButtonRef.current.contains(target)
      ) {
        setShowBulletMenu(false);
      }

      if (
        showClothes &&
        clothesModalRef.current &&
        !clothesModalRef.current.contains(target)
      ) {
        const shopLink = menuRef.current?.querySelector(
          'a[data-nav-id="shop"]',
        );

        if (shopLink && shopLink.contains(target)) {
          return;
        }
        setShowClothes(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [showClothes, showBulletMenu]);

  const handleMouseEnter = (id: string) => {
    if (id === "shop") {
      setShowClothes(true);
    } else {
      setShowClothes(false);
    }
  };

  const handleMobileClick = (id: string) => {
    if (id === "shop") {
      setShowClothes((prev) => !prev);
    } else {
      setShowClothes(false);
    }
    setShowBulletMenu(false);
  };

  const isOpaque =
    forceOpaqueFromContext || isNavbarHovered || showClothes || isScrolled;

  return (
    <div className={cn("relative items-center justify-center")}>
      <div>
        <div
          className={cn(
            "fixed font-serif top-0 z-30 grid grid-cols-3 items-center aspect-[60/2] w-full px-2 lg:px-4 text-xs transition-all duration-300 border-b border-gray-aca/30",
            isOpaque
              ? "bg-white text-vintage-green"
              : "text-white border-none shadow-none",
          )}
          ref={menuRef}
          onMouseEnter={() => setIsNavbarHovered(true)}
          onMouseLeave={() => {
            if (!showClothes) {
              setIsNavbarHovered(false);
            }
          }}
        >
          <div className={cn("flex items-center")}>
            <button
              ref={toggleButtonRef}
              aria-label={t("nav.openMobileMenu")}
              className={cn("lg:hidden text-2xl")}
              onClick={() => {
                setShowBulletMenu(!showBulletMenu);
                setShowClothes(false);
              }}
            >
              ☰
            </button>

            <nav aria-label={t("nav.mainNavigation")}>
              <ul className={cn("hidden lg:flex gap-4 items-center")}>
                {navLinks.map(({ id, href, label }) => (
                  <li key={id}>
                    <Link
                      href={href}
                      data-nav-id={id}
                      className={cn("uppercase hover:underline")}
                      onMouseEnter={() => handleMouseEnter(id)}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className={cn("flex justify-center")}>
            <Link href={PAGE_URLS.HOMEPAGE} className={cn("text-lg")}>
              <div>Methys</div>
            </Link>
          </div>
          <div className={cn("flex items-center justify-end gap-2.5")}>
            <Link
              href={isAuthenticated ? PAGE_URLS.ACCOUNT : "/login"}
              aria-label={
                isAuthenticated ? t("account.title") : t("footer.signUpSignIn")
              }
              className={cn("relative group p-2 rounded-full")}
            >
              <svg
                className={cn(
                  "w-5 h-5 lg:w-6 lg:h-6 transition-colors group-hover:text-vintage-brown",
                )}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </Link>
            <button
              onClick={toggleWishlist}
              className={cn("relative group cursor-pointer")}
              aria-label={t("nav.wishlistWithCount", { count: wishlistCount })}
            >
              <div className={cn("relative p-2 rounded-full")}>
                <svg
                  className={cn(
                    "w-5 h-5 lg:w-6 lg:h-6 group-hover:text-red-500 transition-colors",
                  )}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
                {wishlistCount > 0 && (
                  <span
                    className={cn(
                      "absolute top-1 right-1 text-[10px] rounded-full w-3 h-3 flex items-center justify-center",
                      isOpaque
                        ? "bg-vintage-green text-white"
                        : "bg-white text-vintage-green",
                    )}
                  >
                    {wishlistCount > 99 ? "99+" : wishlistCount}
                  </span>
                )}
              </div>
            </button>

            <button
              onClick={toggleShoppingCart}
              className={cn("relative group cursor-pointer")}
              aria-label={t("nav.cartWithCount", { count: ShoppingCartCount })}
            >
              <div
                className={cn(
                  "relative p-1 sm:p-3 lg:p-2 rounded-full transition-colors group",
                )}
              >
                <CartSvg
                  className={cn(
                    "w-5 h-5 lg:w-6 lg:h-6 transition-colors",
                    isOpaque ? "text-vintage-green" : "text-white",
                  )}
                />
                {ShoppingCartCount > 0 && (
                  <span
                    className={cn(
                      "absolute top-1 right-1 text-[10px] rounded-full w-3 h-3 flex items-center justify-center",
                      isOpaque
                        ? "bg-vintage-green text-white"
                        : isShoppingCartOpen
                          ? "text-white"
                          : "bg-white text-vintage-green",
                    )}
                  >
                    {ShoppingCartCount > 99 ? "99+" : ShoppingCartCount}
                  </span>
                )}
              </div>
            </button>

            <div className={cn("hidden lg:flex items-center gap-4")}>
              {!isAuthLoading && isAuthenticated && (
                <LogoutButton className={cn("ml-auto")} />
              )}
              <LanguageSwitcher />
              {/* <BulletButtonSideBar /> */}
            </div>
          </div>

          {/* Mobile Menu */}
          {showBulletMenu && (
            <nav
              className={cn(
                "block lg:hidden absolute top-full left-0 w-full bg-white shadow-md transition-all duration-300 ease-in-out cursor-pointer",
              )}
              aria-label={t("nav.mobileNavigation")}
            >
              <ul className={cn("flex flex-col px-4 py-4 gap-3")}>
                {navLinks.map(({ id, href, label }) => (
                  <li key={id}>
                    <Link
                      href={href}
                      onClick={() => handleMobileClick(id)}
                      className={cn(
                        "block text-left text-black py-2 border-b border-gray-200",
                      )}
                    >
                      {label}
                    </Link>
                  </li>
                ))}

                {!isAuthLoading && isAuthenticated && (
                  <li>
                    <LogoutButton className={cn("m-4 bg-default-cold!")} />
                  </li>
                )}
              </ul>
            </nav>
          )}
        </div>
      </div>

      {showClothes && (
        <div
          ref={clothesModalRef}
          className={cn(
            "fixed top-16 left-0 z-40 h-auto max-h-[calc(100vh-4rem)] w-auto bg-white shadow-lg rounded-r-3xl transition-transform duration-300 transform translate-x-0",
          )}
          style={{
            transform: showClothes ? "translateX(0)" : "translateX(-100%)",
            minWidth: "320px",
          }}
        >
          <button
            type="button"
            className={cn(
              "absolute top-4 right-4 text-cyan-900 text-3xl w-8 h-8 flex items-center justify-center rounded-full hover:bg-vintage-green",
            )}
            onClick={() => setShowClothes(false)}
            aria-label={t("nav.closeShopMenu")}
          >
            &times;
          </button>
          <div>{dropDownMenu}</div>
        </div>
      )}
      <WishlistSidebar
        isOpen={isWishlistOpen}
        onClose={closeWishlist}
        getValidImage={getValidImage}
      />
      <CartSideBar
        isOpen={isShoppingCartOpen}
        onClose={closeShoppingCart}
        getValidImage={getValidImage}
      />
    </div>
  );
};

export default Menu;
