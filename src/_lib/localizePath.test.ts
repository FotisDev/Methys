import { describe, expect, it } from "vitest";
import { localizePath, splitLocale } from "./localizePath";

describe("localizePath", () => {
  it("prefixes internal paths with a non-default locale", () => {
    expect(localizePath("/help", "el")).toBe("/el/help");
    expect(localizePath("/collections/clothing/jackets", "de")).toBe(
      "/de/collections/clothing/jackets",
    );
  });

  it("does not prefix English, the default locale", () => {
    expect(localizePath("/help", "en")).toBe("/help");
    expect(localizePath("/", "en")).toBe("/");
    expect(localizePath("/collections?size=M", "en")).toBe(
      "/collections?size=M",
    );
  });

  it("maps the root to the locale home page", () => {
    expect(localizePath("/", "da")).toBe("/da");
    expect(localizePath("/?ref=x", "da")).toBe("/da?ref=x");
  });

  it("keeps query strings and hashes", () => {
    expect(localizePath("/collections?size=M#top", "el")).toBe(
      "/el/collections?size=M#top",
    );
  });

  it("keeps an explicit non-default locale", () => {
    expect(localizePath("/de", "el")).toBe("/de");
    expect(localizePath("/de/help", "el")).toBe("/de/help");
  });

  it("strips an explicit /en prefix", () => {
    expect(localizePath("/en/help", "el")).toBe("/help");
    expect(localizePath("/en", "el")).toBe("/");
    expect(localizePath("/en?x=1")).toBe("/?x=1");
  });

  it("falls back to English for missing or unknown locales", () => {
    expect(localizePath("/help")).toBe("/help");
    expect(localizePath("/help", "fr")).toBe("/help");
  });

  it("leaves external, relative and protocol-relative links alone", () => {
    expect(localizePath("https://stripe.com", "el")).toBe("https://stripe.com");
    expect(localizePath("//cdn.example.com/x.js", "el")).toBe(
      "//cdn.example.com/x.js",
    );
    expect(localizePath("#reviews", "el")).toBe("#reviews");
    expect(localizePath("?size=M", "el")).toBe("?size=M");
  });

  it("does not treat a path that merely starts with a locale as localized", () => {
    expect(localizePath("/english-collection", "el")).toBe(
      "/el/english-collection",
    );
    expect(localizePath("/english-collection", "en")).toBe(
      "/english-collection",
    );
  });
});

describe("splitLocale", () => {
  it("reads the locale prefix", () => {
    expect(splitLocale("/el/help")).toEqual({ locale: "el", path: "/help" });
    expect(splitLocale("/de")).toEqual({ locale: "de", path: "/" });
  });

  it("treats unprefixed paths as English", () => {
    expect(splitLocale("/help")).toEqual({ locale: "en", path: "/help" });
    expect(splitLocale("/")).toEqual({ locale: "en", path: "/" });
    expect(splitLocale("/english-collection")).toEqual({
      locale: "en",
      path: "/english-collection",
    });
  });
});
