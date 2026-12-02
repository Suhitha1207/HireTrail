// "2026-12-02" -> "2 Dec 2026"
export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC", // date only, so don't shift it by time zone
  });
}
