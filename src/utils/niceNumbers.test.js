import { describe, it, expect } from 'vitest';
import { niceCeil, tickStep, tickValues, tickLabel } from './niceNumbers.js';

describe('niceCeil', () => {
  it('rounds up to a tidy number', () => {
    expect(niceCeil(36)).toBe(40);
    expect(niceCeil(7.3)).toBe(8);
    expect(niceCeil(112)).toBe(120);
    expect(niceCeil(0.34)).toBeCloseTo(0.4, 12);
  });

  it('leaves tidy numbers alone', () => {
    expect(niceCeil(5)).toBe(5);
    expect(niceCeil(40)).toBe(40);
    expect(niceCeil(100)).toBe(100);
  });

  it('never returns less than its input, and falls back to 1 for bad input', () => {
    for (const v of [0.7, 3.3, 9.9, 17, 61, 999, 1234]) {
      expect(niceCeil(v)).toBeGreaterThanOrEqual(v);
    }
    expect(niceCeil(0)).toBe(1);
    expect(niceCeil(-4)).toBe(1);
    expect(niceCeil(NaN)).toBe(1);
  });
});

describe('tickStep', () => {
  it('picks 1, 2 or 5 times a power of ten', () => {
    expect(tickStep(100, 6)).toBe(20);
    expect(tickStep(35, 7)).toBe(5);
    expect(tickStep(10, 5)).toBe(2);
    expect(tickStep(1, 5)).toBeCloseTo(0.2, 12);
  });
});

describe('tickValues', () => {
  it('lists multiples of the step up to max', () => {
    expect(tickValues(35, 5)).toEqual([0, 5, 10, 15, 20, 25, 30, 35]);
    expect(tickValues(36, 10)).toEqual([0, 10, 20, 30]);
  });

  it('avoids floating-point noise', () => {
    expect(tickValues(0.6, 0.1)).toEqual([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6]);
  });
});

describe('tickLabel', () => {
  it('only shows decimals when the step needs them', () => {
    expect(tickLabel(10, 5)).toBe('10');
    expect(tickLabel(0.5, 0.5)).toBe('0.5');
    expect(tickLabel(0.2, 0.2)).toBe('0.2');
    expect(tickLabel(20, 2)).toBe('20');
  });
});
