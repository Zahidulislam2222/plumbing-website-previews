/**
 * How much of each of the five stars to fill for a rating, so the stars never show more
 * than the listing does: 4.5 → [1, 1, 1, 1, 0.5], 3.8 → [1, 1, 1, 0.8, 0].
 */
export function starFills(rating: number, stars = 5): number[] {
  return Array.from({ length: stars }, (_, i) => Math.round(Math.min(Math.max(rating - i, 0), 1) * 100) / 100);
}
