import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import { DIR, FRAMES, SHARP, TALL_FRAMES, TALL_RESTS, TALL_ROUTE, TALL_STOPS, frameAt, secondAt, settle } from './paperStageMotion';

const file = (name: string) => `public${DIR}/${name}`, webp = (n: number) => `${String(n).padStart(3, '0')}.webp`;

test('every picture the cover asks for is on disk', () => {
  const asked = [...FRAMES.map(webp), ...SHARP.map(n => `x/${webp(n)}`), ...TALL_FRAMES.map(n => `t/${webp(n)}`), 'v0.webp', 'v1.webp', 'v2.webp', 'v3.webp', 'rasgado.svg', 'lente.png', 'fibra.webp'];
  expect(asked.filter(name => !existsSync(file(name)))).toEqual([]);
});

test('the places where the sheet waits to be read have a 2560 px frame', () => {
  for (const screens of [0, 1, 1.4, 5.5, 6]) expect(SHARP).toContain(FRAMES.find(n => n >= frameAt(secondAt(screens))));
});

test('on phones each scene waits on the very frame of its still, and the scroll never goes back in the film', () => {
  TALL_RESTS.forEach(([from, to], n) => {
    expect(TALL_FRAMES).toContain(frameAt(TALL_STOPS[n]));
    for (const screens of [from, Math.min(to, 4)]) expect(frameAt(secondAt(screens, 1, TALL_ROUTE))).toBe(frameAt(TALL_STOPS[n]));
  });
  const path = Array.from({ length: 300 }, (_, i) => secondAt(i / 100, 1, TALL_ROUTE));
  expect(path.every((s, i) => !i || s >= path[i - 1])).toBe(true);
});

test('letting go never leaves the sheet half folded', () => {
  for (const down of [true, false]) for (let x = 0; x < 4; x += 0.05) {
    const end = settle(x, down);
    expect(TALL_RESTS.some(([from, to]) => end >= from && end <= to)).toBe(true);
  }
  expect(settle(0.5, true)).toBe(1); // half way down it finishes the fold
  expect(settle(0.5, false)).toBe(0.1); // half way up it undoes it
  expect(settle(0.15, true)).toBe(0.1); // barely begun
});
