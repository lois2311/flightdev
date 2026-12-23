import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { DIR, FRAMES, SHARP, frameAt, secondAt } from './paperStageMotion';

const file = (name: string) => `public${DIR}/${name}`, webp = (n: number) => `${String(n).padStart(3, '0')}.webp`;

test('every picture the cover asks for is on disk', () => {
  const asked = [...FRAMES.map(webp), ...SHARP.map(n => `x/${webp(n)}`), 'v0.webp', 'v1.webp', 'v2.webp', 'v3.webp', 'vertical.mp4', 'vertical.av1.mp4', 'rasgado.svg', 'lente.png', 'fibra.webp'];
  expect(asked.filter(name => !existsSync(file(name)))).toEqual([]);
});

test('the places where the sheet waits to be read have a 2560 px frame', () => {
  for (const screens of [0, 1, 1.4, 5.5, 6]) expect(SHARP).toContain(FRAMES.find(n => n >= frameAt(secondAt(screens))));
});

test('the vertical film says which color matrix it uses', () => {
  // Without the tag (colr box, nclx 1/1/1) phones guess, and the film turns greener than the stills it crosses to.
  for (const name of ['vertical.mp4', 'vertical.av1.mp4']) expect(readFileSync(file(name)).includes(Buffer.from([...Buffer.from('colrnclx'), 0, 1, 0, 1, 0, 1]))).toBe(true);
});
