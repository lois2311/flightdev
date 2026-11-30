import { describe, expect, it } from 'vitest';
import { dither, quad, ridge, volcano } from './ridgeline';

describe('ridgeline', () => {
  it('dither stays inside the palette for any tone', () => {
    for (const t of [-1, 0, 0.5, 0.999, 1, 2]) for (const b of [0.01, 0.5, 0.99]) {
      const i = dither(t, 7, b);
      expect(i).toBeGreaterThanOrEqual(0);
      expect(i).toBeLessThanOrEqual(6);
    }
  });

  it('ridges stay finite and never climb far above the band top', () => {
    for (let i = 0; i < 6; i++) for (const y of ridge(400, 100, 300, i, 6, 23)) {
      expect(Number.isFinite(y)).toBe(true);
      expect(y).toBeGreaterThan(100 - 200 * 0.2);
    }
  });

  it('the volcano peaks at its centre and is absent outside its flanks', () => {
    const v = volcano(400, 300, 80, 20, 200, 23);
    expect(v[300]).toBeLessThan(40);
    expect(v[100]).toBe(Infinity);
  });

  it('quad starts and ends on its endpoints', () => {
    expect(quad([0, 0], [5, 9], [10, 0], 0).slice(0, 2)).toEqual([0, 0]);
    expect(quad([0, 0], [5, 9], [10, 0], 1).slice(0, 2)).toEqual([10, 0]);
  });
});
