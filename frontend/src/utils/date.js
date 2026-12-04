export function formatDate(date) {
  if (!date) return "";
  return date.split("-").reverse().join("/"); // "2026-12-05" -> "05/12/2026"
}