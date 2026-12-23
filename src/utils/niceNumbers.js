/*
 * "Nice number" helpers for drawing axes: round numbers that look tidy on a
 * scale. Pure functions, unit-tested in niceNumbers.test.js.
 */

const NICE_STEPS = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

/** Smallest round number that is >= value. Example: 36 -> 40, 7.3 -> 8, 112 -> 120. */
export function niceCeil(value) {
  if (!(value > 0)) return 1;
  const base = 10 ** Math.floor(Math.log10(value));
  for (const n of NICE_STEPS) {
    if (n * base >= value * (1 - 1e-12)) return n * base;
  }
  return 10 * base;
}

/** A tick spacing (1, 2 or 5 times a power of ten) giving about `target` ticks across `span`. */
export function tickStep(span, target = 6) {
  const raw = span / target;
  const base = 10 ** Math.floor(Math.log10(raw));
  for (const n of [1, 2, 5, 10]) {
    if (n * base >= raw) return n * base;
  }
  return 10 * base;
}

/** Tick values 0, step, 2*step ... up to and including max. */
export function tickValues(max, step) {
  const values = [];
  for (let i = 0; i * step <= max + step * 1e-9; i += 1) {
    values.push(Number((i * step).toPrecision(12)));
  }
  return values;
}

/** Label text for a tick: only shows decimals when the step needs them. */
export function tickLabel(value, step) {
  const decimals = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
  return value.toFixed(decimals);
}
