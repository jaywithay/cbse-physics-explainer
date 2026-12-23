/** Format a number for display with a fixed number of decimals ("–" if it isn't a number). */
export function formatNumber(value, digits = 1) {
  if (!Number.isFinite(value)) return '–';
  const text = value.toFixed(digits);
  // Avoid showing "-0.0" for tiny negative values.
  return Number(text) === 0 ? (0).toFixed(digits) : text;
}
