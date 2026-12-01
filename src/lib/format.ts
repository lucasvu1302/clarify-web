// Side-effect-free helpers that client islands may import. Never import "@/data" from an island:
// that module validates both locale configs at import time and would ship them to the browser.
export function formatResultsCount(
  template: string,
  shown: number,
  total: number,
): string {
  return template
    .replace("{shown}", String(shown))
    .replace("{total}", String(total));
}
