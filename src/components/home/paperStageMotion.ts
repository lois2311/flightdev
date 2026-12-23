// Scroll engine for the home's paper stage. One sheet is Vendra's receipt, FlightDev's plane and Nexo's work order.
// Scroll position picks a frame of the film and draws it on a canvas: reversible, and it never blocks the scroll.
// Phones run the same engine with their own vertical frames. They used to play a video from scene to scene: at three times
// its speed that asks for 79 full-HD frames a second, more than many phones can decode, and it froze half way.
// Assets live in public/papel/v2 (cached for a year: a new film needs a new folder). Recipe: docs/video/el-papel/GUION.md.

import { NAV_CONTEXT } from '@/lib/fx';

export const DIR = '/papel/v2';
/** Same query as the `max-aspect-ratio` blocks in paper.module.css. */
export const TALL = '(max-aspect-ratio: 5/4)';
const FPS = 24;
type Route = readonly (readonly [screens: number, second: number])[];

const list = (ranges: readonly (readonly [from: number, to: number, step: number])[]) =>
  ranges.flatMap(([from, to, step]) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step));
/** Frames of each 24 fps film that exist on disk: closer together where the sheet moves more. */
export const FRAMES: readonly number[] = list([[1, 100, 1], [101, 180, 2], [181, 250, 4], [251, 384, 2], [385, 440, 1], [441, 501, 2]]);
export const TALL_FRAMES: readonly number[] = list([[1, 37, 4], [39, 54, 1], [56, 104, 2], [108, 126, 6], [128, 218, 3], [224, 229, 5], [240, 251, 11], [264, 268, 2], [269, 312, 1], [314, 324, 2], [330, 394, 8], [396, 470, 2], [474, 490, 4], [502, 515, 13]]);

/** Frames where a scene is read standing still. They also exist at 2560 px (/x) for dense screens: moving, 1920 is plenty. */
export const SHARP: readonly number[] = FRAMES.filter(n => n === 20 || n === 49 || (n >= 193 && n <= 255) || (n >= 481 && n <= 493));

export const frameAt = (second: number) => Math.round(second * FPS) + 1;

// Screens scrolled -> second of the film. Where the second barely moves, the sheet waits still to be read.
const ROUTE: Route = [[0, 0.8], [0.7, 2], [1.5, 2], [2.6, 8], [3.4, 10.6], [4.55, 20], [5.5, 20.5]];
/** Phones: the seconds the stills v1 to v3 show, and the screens of scroll where each one waits. */
export const TALL_STOPS = [2.2, 9.5, 21.4];
export const TALL_RESTS: readonly (readonly [number, number])[] = [[0, 0.1], [1, 1.1], [2, 99]];
/** Between two rests every frame gets the same stretch of finger, so the slow parts of the film don't feel like a dead scroll. */
export const TALL_ROUTE: Route = TALL_RESTS.flatMap(([from, to], n) => {
  const stop = TALL_STOPS[n], next = TALL_RESTS[n + 1];
  const between = next ? TALL_FRAMES.filter(f => f > frameAt(stop) && f < frameAt(TALL_STOPS[n + 1])) : [];
  return [[from, stop], [to, stop], ...between.map((f, i) => [to + (next[0] - to) * (i + 1) / (between.length + 1), (f - 1) / FPS])] as [number, number][];
});

export function secondAt(screens: number, opening = 1, route = ROUTE): number {
  const last = route[route.length - 1];
  if (screens >= last[0]) return last[1];
  const i = Math.max(1, route.findIndex(p => p[0] > screens)), [a, b] = [route[i - 1], route[i]];
  const start = i === 1 ? a[1] * opening : a[1]; // on load the printer runs from 0 to its resting second
  return start + (b[1] - start) * Math.max(0, (screens - a[0]) / (b[0] - a[0]));
}

/** Phones: where the scroll should end when the finger lets go half way through a fold: past it, or back if it had barely begun. */
export function settle(target: number, down: boolean): number {
  const n = TALL_RESTS.findIndex(([, to]) => target <= to), from = TALL_RESTS[n][0];
  if (target >= from) return target;
  const before = TALL_RESTS[n - 1][1], done = (target - before) / (from - before);
  return done > (down ? 0.12 : 0.88) ? from : before;
}

/** Frames the picture may lag behind the scroll before a scene's text waits for it, and before the ink leaves the sheet. */
const LAG = { text: 30, ink: 2 };
const WORLDS = [
  { brand: 'vendra', navLabel: 'Vendra POS', navField: 'light' },
  { brand: 'flightdev', navLabel: 'Software para empresas', navField: 'light' },
  { brand: 'nexo', navLabel: 'Nexo Taller', navField: 'dark' },
];

export function mountPaperStage(root: HTMLElement): () => void {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return () => {}; // CSS shows three still scenes
  const tall = matchMedia(TALL), turned = () => { stop(); stop = start(root, tall.matches); };
  let stop = start(root, tall.matches);
  tall.addEventListener('change', turned);
  return () => { tall.removeEventListener('change', turned); stop(); };
}

function start(root: HTMLElement, tall: boolean): () => void {
  const ac = new AbortController(), { signal } = ac;
  const frames = tall ? TALL_FRAMES : FRAMES, dir = tall ? `${DIR}/t` : DIR, route = tall ? TALL_ROUTE : ROUTE;
  const stage = root.querySelector<HTMLElement>('[data-stage]')!, canvas = root.querySelector('canvas')!, ctx = canvas.getContext('2d', { alpha: false })!;
  const cues = [...root.querySelectorAll<HTMLElement>('[data-wide]')].map(el => {
    const [from, to] = el.dataset[tall ? 'tall' : 'wide']!.split(',').map(Number);
    return { el, from, to, lag: el.closest('[data-ink]') ? LAG.ink : LAG.text };
  });

  /* ---- Frames ---- */
  // Kept as Blobs: createImageBitmap(blob) decodes off the main thread; from an image element it blocks it (15 fps against 60).
  const blobs = new Map<number, Blob>(), bitmaps = new Map<number, ImageBitmap | null>();
  let drawn = 1, decoding = 0, loading = false, opening = 0, crisp = 0;
  const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const dense = !tall && !saver && canvas.clientWidth * devicePixelRatio > 1920;
  delete canvas.dataset.ready; // empty until its first frame: the poster shows through
  [canvas.width, canvas.height] = tall ? [720, 1280] : dense ? [2560, 1440] : [1920, 1080];
  const load = (n: number) => blobs.has(n) ? undefined : fetch(`${dir}/${String(n).padStart(3, '0')}.webp`, { signal })
    .then(r => (r.ok ? r.blob() : Promise.reject(r.status))).then(b => { blobs.set(n, b); wake(); }).catch(() => {});

  async function loadFrames() {
    if (loading) return;
    loading = true;
    // Enough for the printer to run by itself: on phones until the receipt is cut and falls.
    const [lead, time] = tall ? [frames.indexOf(frameAt(TALL_STOPS[0])) + 1, 2200] : [20, 1500];
    await Promise.all(frames.slice(0, lead).map(load));
    const t0 = performance.now();
    const open = (now: number) => {
      const x = Math.min(1, Math.max(0, now - t0) / time);
      opening = 1 - (1 - x) ** 3; wake();
      if (x < 1 && !signal.aborted) requestAnimationFrame(open);
    };
    requestAnimationFrame(open);
    if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, { once: true, signal }));
    // A sparse pass first, so a jump to any scene has something close to draw. Data savers stop there.
    const queue = [...frames.filter((_, i) => i % 8 === 0), ...(saver ? [] : frames)];
    await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length && !signal.aborted) await load(queue.shift()!); }));
  }

  let last = 0;
  function draw(target: number) {
    let i = frames.findIndex(n => n >= target);
    if (i < 0) i = frames.length - 1;
    // Looks ahead in steps as long as the last one: in a fast scroll the next few frames are already behind when they decode.
    const step = i - last, stride = Math.min(10, Math.abs(step)) || 1, direction = step < 0 ? -1 : 1, reach = 8 * stride + 6;
    last = i;
    for (const k of [0, 1, 2, 3, 4, 5, 6, 7, 8, -1, -2]) {
      const n = frames[i + k * stride * direction];
      if (decoding >= 6 || !blobs.has(n) || bitmaps.has(n)) continue;
      decoding++; bitmaps.set(n, null);
      createImageBitmap(blobs.get(n)!)
        .then(b => { if (bitmaps.has(n) && !signal.aborted) bitmaps.set(n, b); else b.close(); }, () => { bitmaps.delete(n); })
        .finally(() => { decoding--; wake(); });
    }
    let best = drawn;
    for (const [n, b] of bitmaps) {
      if (b && Math.abs(n - target) < Math.abs(best - target)) best = n;
      if (Math.abs(frames.indexOf(n) - i) > reach && n !== best) release(n);
    }
    if (best !== drawn) { ctx.drawImage(bitmaps.get(best)!, 0, 0, canvas.width, canvas.height); drawn = best; crisp = 0; canvas.dataset.ready = ''; }
  }
  /** The scroll stopped on a scene: the same frame again, with every pixel the screen has. */
  async function sharpen(n: number) {
    crisp = n;
    const b = await fetch(`${DIR}/x/${String(n).padStart(3, '0')}.webp`, { signal }).then(r => r.blob()).then(createImageBitmap).catch(() => null);
    if (b && crisp === n) ctx.drawImage(b, 0, 0, canvas.width, canvas.height);
    b?.close();
  }
  const release = (n: number) => { bitmaps.get(n)?.close(); bitmaps.delete(n); };

  // Phones: where a scene waits, its still covers the canvas with the same picture at full detail.
  const stills = [...root.querySelectorAll<HTMLElement>('[data-still]')], glass = [stage, document.querySelector('header')];
  let still = -1;
  const cover = (n: number) => {
    if (n !== still) { still = n; stills.forEach((el, i) => el.toggleAttribute('data-show', i === n)); }
    for (const el of glass) el?.toggleAttribute('data-folding', n < 0); // globals.css: no glass over a moving film
  };

  /* ---- One clock ---- */
  let at: number | null = null, raf = 0, before = 0, world = -1, y = scrollY, down = true, scrolled = 0, touched = false, held = false;
  let glide: { from: number; by: number; since: number; time: number; last: number } | null = null;
  /** The page itself finishes the fold, so finger and sheet never lose each other. Any touch, or any other scroll, takes over. */
  function finish(target: number, now: number) {
    if (!glide) {
      if (now - scrolled < 140) return wake();
      const by = (settle(target, down) - target) * stage.clientHeight;
      if (Math.abs(by) < 1) return;
      glide = { from: scrollY, by, since: now, time: 320 + 480 * Math.abs(by) / stage.clientHeight, last: scrollY };
    }
    if (Math.abs(scrollY - glide.last) > 2) { glide = null; scrolled = now; return wake(); }
    const x = Math.min(1, (now - glide.since) / glide.time);
    scrollTo({ top: glide.from + glide.by * (1 - (1 - x) ** 3), behavior: 'instant' });
    glide.last = scrollY;
    if (x === 1) glide = null;
    wake();
  }
  function wake() { if (!raf && !signal.aborted) raf = requestAnimationFrame(tick); }
  function tick(now: number) {
    raf = 0;
    const box = root.getBoundingClientRect(), target = Math.max(0, -box.top / stage.clientHeight), dt = Math.min(0.05, (now - before) / 1000);
    before = now;
    if (box.bottom < 0) { bitmaps.forEach((_, n) => release(n)); at = target; if (tall) cover(2); return; } // the first scene on the way back up
    void loadFrames();
    const from = at ?? target;
    at = from + (target - from) * (1 - Math.exp(-dt * (tall ? 14 : 9)));
    if (Math.abs(target - at) < 0.0008) at = target; else wake();
    if (touched && !held) finish(target, now);
    const frame = frameAt(secondAt(at, opening, route));
    draw(frame);
    let shown = drawn;
    if (tall) {
      const n = opening < 1 ? -1 : TALL_RESTS.findIndex(([a, b]) => at! >= a && at! <= b);
      // Also when its frame has not arrived: the still is the scene. It stays until the canvas has something close to go on with.
      if (n >= 0 && (drawn === frame || !blobs.has(frame))) cover(n);
      else if (Math.abs(drawn - frame) <= LAG.text) cover(-1);
      if (still >= 0) shown = frameAt(TALL_STOPS[still]);
    }
    const behind = Math.abs(shown - frame), second = (shown - 1) / FPS, settled = at === target && !decoding;
    if (settled && dense && opening === 1 && crisp !== drawn && SHARP.includes(drawn)) void sharpen(drawn);
    // The picture can lag behind the scroll: a scene's text waits for it, unless there is nothing left to wait for.
    for (const c of cues) {
      const x = tall ? second : at;
      c.el.toggleAttribute('data-on', x >= c.from && x < c.to && (behind <= c.lag || (settled && c.lag === LAG.text)));
    }
    const w = second > 12.1 ? 2 : second > 6 ? 1 : 0;
    if (w !== world) {
      world = w;
      Object.assign(canvas.dataset, WORLDS[w]); // on the canvas, which has nothing inside: on the section it restyled three scenes at once
      dispatchEvent(new Event(NAV_CONTEXT));
    }
  }

  addEventListener('scroll', () => {
    if (!glide && Math.abs(scrollY - y) > 2) { down = scrollY > y; scrolled = performance.now(); } // less is the browser's bar trembling
    if (glide || Math.abs(scrollY - y) > 2) y = scrollY;
    wake();
  }, { passive: true, signal });
  addEventListener('resize', wake, { signal });
  if (tall) for (const type of ['touchstart', 'touchend', 'touchcancel'] as const) {
    addEventListener(type, e => { touched = true; held = e.touches.length > 0; if (held) glide = null; else scrolled = performance.now(); wake(); }, { passive: true, signal });
  }
  // Tabbing into a scene that is not on screen goes to it. Only the keyboard: a clicked link gets its focus back when the tab does.
  root.addEventListener('focusin', e => {
    const s = (e.target as Element).closest<HTMLElement>('[data-scene]');
    if (s && (e.target as Element).matches(':focus-visible') && !s.querySelector('[data-copy]')!.hasAttribute('data-on')) document.getElementById(s.dataset.scene!)?.scrollIntoView({ behavior: 'instant' });
  }, { signal });
  wake();

  return () => { ac.abort(); cancelAnimationFrame(raf); bitmaps.forEach((_, n) => release(n)); blobs.clear(); cover(-1); glass.forEach(el => el?.removeAttribute('data-folding')); };
}
