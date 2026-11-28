import { describe, expect, it } from "vitest";
import { getSeason } from "./season";

describe("getSeason", () => {
  it.each([
    ["2026-01-15T12:00:00Z", "winter"],
    ["2026-03-01T12:00:00Z", "spring"],
    ["2026-07-10T12:00:00Z", "summer"],
    ["2026-11-28T12:00:00Z", "autumn"],
    ["2026-12-01T12:00:00Z", "winter"],
  ])("%s -> %s", (iso, season) => {
    expect(getSeason(new Date(iso))).toBe(season);
  });

  it("uses Athens time at month boundaries", () => {
    // 23:30 UTC on 30 Nov is already 1 Dec in Athens.
    expect(getSeason(new Date("2026-11-30T23:30:00Z"))).toBe("winter");
  });
});
