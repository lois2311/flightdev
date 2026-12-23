import { expect, test } from 'vitest';
import { camera } from './camera';

const near = (n: number) => expect.closeTo(n, 6);

test('the lit part ends inside the frame, and no edge of the capture shows', () => {
  for (const ratio of [0.8, 1.2, 1.6, 2.9]) {
    for (const box of [[0, 0, 0.3, 0.2], [0.6, 0.75, 0.38, 0.2], [0.35, 0.4, 0.2, 0.3]] as const) {
      const [frame, c] = [1.5, camera(ratio, 1.5, box, 3)];
      const [w, h] = [c.wide * c.zoom, (c.wide / ratio) * c.zoom];
      expect(c.x).toBeLessThanOrEqual(0);
      expect(c.y).toBeLessThanOrEqual(0);
      expect(c.x + w).toBeGreaterThanOrEqual(1 - 1e-9);
      expect(c.y + h).toBeGreaterThanOrEqual(1 / frame - 1e-9);
      expect(c.x + box[0] * w).toBeGreaterThanOrEqual(-1e-9);
      expect(c.x + (box[0] + box[2]) * w).toBeLessThanOrEqual(1 + 1e-9);
      expect(c.y + (box[1] + box[3]) * h).toBeLessThanOrEqual(1 / frame + 1e-9);
      expect(w).toBeLessThanOrEqual(3 + 1e-9);
    }
  }
});

test('a capture with the shape of its frame and nothing to approach stays still', () => {
  expect(camera(1.5, 1.5, [0, 0, 1, 1], 2)).toEqual({ wide: 1, zoom: 1, x: near(0), y: near(0) });
});
