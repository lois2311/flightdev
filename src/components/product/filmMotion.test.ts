import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNT, frameAt, momentAt } from './filmMotion';

const read = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8');
const films = ['../vendra/VendraFilm.tsx', '../nexo/NexoFilm.tsx'].map(read).map(src => ({
  dir: src.match(/dir: '([^']+)'/)![1],
  route: JSON.parse(src.match(/route: (\[\[.*?\]\])/)![1]) as [number, number][],
  cues: [...src.matchAll(/from: (-?[\d.]+), to: ([\d.]+), still: ([\d.]+)/g)].map(m => m.slice(1).map(Number)),
}));

describe('product films', () => {
  it.each(films)('$dir plays forward from its first frame to its last', ({ route }) => {
    expect(route[0]).toEqual([0, 0]);
    expect(route.at(-1)![1]).toBe(1);
    route.slice(1).forEach(([screens, moment], i) => {
      expect(screens).toBeGreaterThan(route[i][0]);
      expect(moment).toBeGreaterThanOrEqual(route[i][1]);
    });
    expect(frameAt(momentAt(route, 0), COUNT.wide)).toBe(1);
    expect(frameAt(momentAt(route, 99), COUNT.tall)).toBe(COUNT.tall);
  });

  it.each(films)('$dir has every frame on disk', ({ dir }) => {
    for (const [short, count] of [['h', COUNT.wide], ['v', COUNT.tall]] as const) {
      expect(readdirSync(new URL(`../../../public${dir}/${short}`, import.meta.url))).toHaveLength(count);
    }
  });

  it.each(films)('$dir never shows two texts at once', ({ cues }) => {
    expect(cues).toHaveLength(4);
    cues.forEach(([from, to, still], i) => {
      expect(still).toBeGreaterThanOrEqual(from);
      expect(still).toBeLessThan(to);
      if (i) expect(from).toBeGreaterThan(cues[i - 1][1]);
    });
  });
});
