// Scroll engine for the opening film of a product page: one canvas, frames on disk, the scroll picks the frame.
// Same rules as the home's stage (components/home/paperStageMotion.ts): it never blocks the scroll and the text waits
// for its picture. Unlike the home, tall screens run on frames too: these are short enough for a phone to hold.
// Assets: public/papel/<product>-v1 (cached for a year: a new film needs a new folder). Recipe: docs/video/productos.

/** Same query as the `max-aspect-ratio` blocks in film.module.css. */
export const TALL = '(max-aspect-ratio: 1/1)';
/** Frames on disk for each shape of the film. */
export const COUNT = { wide: 121, tall: 61 };

export type Film = {
  dir: string;
  /** [screens scrolled, moment of the film 0-1]. Where the moment barely moves, the scene waits to be read. */
  route: readonly (readonly [number, number])[];
};

export function momentAt(route: Film['route'], screens: number): number {
  const last = route[route.length - 1];
  if (screens >= last[0]) return last[1];
  const i = Math.max(1, route.findIndex(p => p[0] > screens)), [a, b] = [route[i - 1], route[i]];
  return a[1] + (b[1] - a[1]) * Math.max(0, (screens - a[0]) / (b[0] - a[0]));
}
export const frameAt = (moment: number, count: number) => Math.round(moment * (count - 1)) + 1;
export const frameUrl = (dir: string, tall: boolean, n: number) => `${dir}/${tall ? 'v' : 'h'}/${String(n).padStart(3, '0')}.webp`;

export function mountFilm(root: HTMLElement, { dir, route }: Film): () => void {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return () => {}; // CSS stacks the stills
  const ac = new AbortController(), { signal } = ac;
  const canvas = root.querySelector('canvas')!, ctx = canvas.getContext('2d', { alpha: false })!, media = matchMedia(TALL);
  const cues = [...root.querySelectorAll<HTMLElement>('[data-from]')];
  const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

  // Blobs, not images: createImageBitmap(blob) decodes off the main thread. Only a window around the playhead stays decoded.
  let tall = media.matches, count = 0, blobs = new Map<number, Blob>(), bitmaps = new Map<number, ImageBitmap | null>();
  let drawn = 0, decoding = 0, at: number | null = null, raf = 0, before = 0, lastTarget = 1;

  const release = (n: number) => { bitmaps.get(n)?.close(); bitmaps.delete(n); };
  async function load() {
    tall = media.matches; count = COUNT[tall ? 'tall' : 'wide'];
    bitmaps.forEach((_, n) => release(n));
    const mine = (blobs = new Map());
    bitmaps = new Map(); drawn = 0; delete canvas.dataset.ready;
    [canvas.width, canvas.height] = tall ? [810, 1440] : [1920, 1080];
    const all = Array.from({ length: count }, (_, i) => i + 1);
    // A sparse pass first, so a jump to any scene has something close to draw. Data savers stop there.
    const queue = [...all.slice(0, 6), ...all.filter(n => n % 6 === 1), ...(saver ? [] : all)];
    await Promise.all(Array.from({ length: 6 }, async () => {
      while (queue.length && blobs === mine && !signal.aborted) {
        const n = queue.shift()!;
        if (mine.has(n)) continue;
        await fetch(frameUrl(dir, tall, n), { signal }).then(r => (r.ok ? r.blob() : Promise.reject(r.status)))
          .then(b => { mine.set(n, b); if (blobs === mine) wake(); }).catch(() => {}); // the poster and its neighbours cover for it
      }
    }));
  }

  function draw(target: number) {
    const step = target < lastTarget ? -1 : 1;
    lastTarget = target;
    const near = (n: number) => Math.abs(n - target);
    // The closest frame that has arrived, then the next ones in the direction of travel.
    let first = 0;
    for (const n of blobs.keys()) if (!first || near(n) < near(first)) first = n;
    for (const n of [first, ...[1, 2, 3, 4, 5, 6, -1].map(k => target + k * step)]) {
      if (decoding >= 4 || !blobs.has(n) || bitmaps.has(n)) continue;
      const mine = bitmaps;
      decoding++; mine.set(n, null);
      createImageBitmap(blobs.get(n)!)
        .then(b => { if (mine === bitmaps && mine.has(n) && !signal.aborted) mine.set(n, b); else b.close(); }, () => { mine.delete(n); })
        .finally(() => { decoding--; wake(); });
    }
    let best = drawn;
    for (const [n, b] of bitmaps) {
      if (b && (!best || near(n) < near(best))) best = n;
      if (near(n) > 14 && n !== first) release(n);
    }
    if (best && best !== drawn && bitmaps.get(best)) {
      ctx.drawImage(bitmaps.get(best)!, 0, 0, canvas.width, canvas.height);
      drawn = best; canvas.dataset.ready = '';
    }
    return !drawn || near(drawn) > Math.max(5, near(first) + 1); // still catching up
  }

  function wake() { if (!raf && !signal.aborted) raf = requestAnimationFrame(tick); }
  function tick(now: number) {
    raf = 0;
    const box = root.getBoundingClientRect(), screens = Math.max(0, -box.top / canvas.parentElement!.clientHeight);
    const dt = Math.min(0.05, (now - before) / 1000);
    before = now;
    if (box.bottom < 0) { bitmaps.forEach((_, n) => release(n)); at = screens; return; }
    if (!count) void load();
    const from = at ?? screens;
    at = from + (screens - from) * (1 - Math.exp(-dt * 10));
    if (Math.abs(screens - at) < 0.001) at = screens; else wake();
    const late = draw(frameAt(momentAt(route, at), count)) && at !== screens;
    for (const el of cues) el.toggleAttribute('data-on', at >= Number(el.dataset.from) && at < Number(el.dataset.to) && !late);
  }

  addEventListener('scroll', wake, { passive: true, signal });
  addEventListener('resize', wake, { signal });
  media.addEventListener('change', () => { count = 0; wake(); }, { signal });
  // Tabbing into a scene that is not on screen goes to it.
  root.addEventListener('focusin', e => {
    const cue = (e.target as Element).closest<HTMLElement>('[data-from]');
    if (!cue || cue.hasAttribute('data-on') || !(e.target as Element).matches(':focus-visible')) return;
    const screens = Math.max(0, (Math.max(0, Number(cue.dataset.from)) + Math.min(route[route.length - 1][0], Number(cue.dataset.to))) / 2);
    scrollTo({ top: root.offsetTop + screens * canvas.parentElement!.clientHeight, behavior: 'instant' });
  }, { signal });
  wake();

  return () => { ac.abort(); cancelAnimationFrame(raf); bitmaps.forEach((_, n) => release(n)); blobs.clear(); };
}
