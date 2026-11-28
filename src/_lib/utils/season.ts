export type Season = "winter" | "spring" | "summer" | "autumn";

// Meteorological seasons (northern hemisphere), by the calendar month in
// Greece so the switch happens at local midnight, not UTC.
export function getSeason(date: Date = new Date()): Season {
  const month = Number(
    new Intl.DateTimeFormat("en-US", {
      month: "numeric",
      timeZone: "Europe/Athens",
    }).format(date),
  );
  if (month === 12 || month <= 2) return "winter";
  if (month <= 5) return "spring";
  if (month <= 8) return "summer";
  return "autumn";
}
