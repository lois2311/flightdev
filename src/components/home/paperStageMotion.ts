// Scroll engine for the home's paper stage. One sheet is Vendra's receipt, FlightDev's plane and Nexo's work order.
// Wide screens: scroll position picks a frame of the film and draws it on a canvas (reversible, never blocks scroll).
// Tall screens: each scene has its second of the vertical film; the video plays up to it.
// Assets live in public/papel/v1 (cached for a year: a new film needs a new folder). Recipe: docs/video/el-papel/GUION.md.

import { NAV_CONTEXT } from '@/lib/fx';

export const DIR = '/papel/v1';
/** Same query as the `max-aspect-ratio` blocks in paper.module.css. */
export const TALL = '(max-aspect-ratio: 5/4)';
const FPS = 24;

/** Frames of the 24 fps film that exist on disk: all of them where the sheet folds, one of every two or four elsewhere. */
export const FRAMES: readonly number[] = [[1, 100, 1], [101, 180, 2], [181, 250, 4], [251, 384, 2], [385, 440, 1], [441, 501, 2]]
  .flatMap(([from, to, step]) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step));

// Screens scrolled -> second of the film. Where the second barely moves, the sheet waits still to be read.
const ROUTE: readonly (readonly [number, number])[] = [[0, 0.8], [0.7, 2], [1.5, 2], [2.6, 8], [3.4, 10.6], [4.55, 20], [5.5, 20.5]];
export function secondAt(screens: number, opening = 1): number {
  const last = ROUTE[ROUTE.length - 1];
  if (screens >= last[0]) return last[1];
  const i = Math.max(1, ROUTE.findIndex(p => p[0] > screens)), [a, b] = [ROUTE[i - 1], ROUTE[i]];
  const start = i === 1 ? a[1] * opening : a[1]; // on load the printer runs from 0 to its resting second
  return start + (b[1] - start) * Math.max(0, (screens - a[0]) / (b[0] - a[0]));
}

const TALL_STOPS = [2.2, 9.5, 21.4];
const WORLDS = [
  { brand: 'vendra', label: 'Vendra POS', field: 'light' },
  { brand: 'flightdev', label: 'Software para empresas', field: 'light' },
  { brand: 'nexo', label: 'Nexo Taller', field: 'dark' },
];

export function mountPaperStage(root: HTMLElement): () => void {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return () => {}; // CSS shows three still scenes
  const ac = new AbortController(), { signal } = ac;
  const stage = root.querySelector<HTMLElement>('[data-stage]')!, canvas = root.querySelector('canvas')!, video = root.querySelector('video')!;
  const ctx = canvas.getContext('2d', { alpha: false })!, tall = matchMedia(TALL);
  const range = (s: string) => s.split(',').map(Number) as [number, number];
  const cues = [...root.querySelectorAll<HTMLElement>('[data-wide]')].map(el => ({ el, wide: range(el.dataset.wide!), tall: range(el.dataset.tall!) }));

  /* ---- Frames ---- */
  // Kept as Blobs: createImageBitmap(blob) decodes off the main thread; from an image element it blocks it (15 fps against 60).
  const blobs = new Map<number, Blob>(), bitmaps = new Map<number, ImageBitmap | null>();
  let drawn = 0, decoding = 0, loading = false, opening = 0;
  const load = (n: number) => blobs.has(n) ? undefined : fetch(`${DIR}/${String(n).padStart(3, '0')}.webp`, { signal })
    .then(r => (r.ok ? r.blob() : Promise.reject(r.status))).then(b => { blobs.set(n, b); wake(); }).catch(() => {});

  async function loadFrames() {
    if (loading) return;
    loading = true;
    await Promise.all(FRAMES.slice(0, 20).map(load));
    const t0 = performance.now();
    const open = (now: number) => {
      const x = Math.min(1, Math.max(0, now - t0) / 1500);
      opening = 1 - (1 - x) ** 3; wake();
      if (x < 1 && !signal.aborted) requestAnimationFrame(open);
    };
    requestAnimationFrame(open);
    if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, { once: true, signal }));
    // A sparse pass first, so a jump to any scene has something close to draw. Data savers stop there.
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const queue = [...FRAMES.filter((_, i) => i % 8 === 0), ...(saver ? [] : FRAMES)];
    await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length && !signal.aborted) await load(queue.shift()!); }));
  }

  function draw(second: number, direction: 1 | -1) {
    const target = Math.round(second * FPS) + 1;
    let i = FRAMES.findIndex(n => n >= target);
    if (i < 0) i = FRAMES.length - 1;
    for (const k of [0, 1, 2, 3, 4, 5, 6, 7, 8, -1, -2]) {
      const n = FRAMES[i + k * direction];
      if (decoding >= 6 || !blobs.has(n) || bitmaps.has(n)) continue;
      decoding++; bitmaps.set(n, null);
      createImageBitmap(blobs.get(n)!)
        .then(b => { if (bitmaps.has(n) && !signal.aborted) bitmaps.set(n, b); else b.close(); }, () => { bitmaps.delete(n); })
        .finally(() => { decoding--; wake(); });
    }
    for (const n of bitmaps.keys()) if (Math.abs(FRAMES.indexOf(n) - i) > 14) release(n);
    for (let d = 0; d < 15; d++) {
      const n = [FRAMES[i - d], FRAMES[i + d]].find(x => bitmaps.get(x));
      if (!n) continue;
      if (n !== drawn) { ctx.drawImage(bitmaps.get(n)!, 0, 0); drawn = n; canvas.dataset.ready = ''; }
      return;
    }
  }
  const release = (n: number) => { bitmaps.get(n)?.close(); bitmaps.delete(n); };

  /* ---- Vertical film ---- */
  let scene = -1, film: Promise<void> | null = null, filmUrl = '';
  // Fetched whole (1 MB): going back to a scene needs seeking, and this way it never waits on the network.
  const loadFilm = () => film ??= fetch(`${DIR}/vertical${video.canPlayType('video/mp4; codecs="av01.0.08M.08"') ? '.av1' : ''}.mp4`, { signal })
    .then(r => r.blob()).then(b => new Promise<void>(done => {
      video.addEventListener('loadeddata', () => done(), { once: true, signal });
      video.src = filmUrl = URL.createObjectURL(b);
      video.load();
    }));
  async function playTo(next: number) {
    if (next === scene) return;
    scene = next;
    try { await loadFilm(); } catch { return; } // the poster and every text stay
    if (next !== scene || signal.aborted) return;
    const stop = TALL_STOPS[next];
    if (stop > video.currentTime) {
      video.playbackRate = Math.min(4, Math.max(1.2, (stop - video.currentTime) / 3.6)); // every step takes about 3.6 s
      try { await video.play(); } catch { if (next === scene) video.currentTime = stop; } // low-power mode refuses autoplay
    } else {
      video.pause(); video.style.opacity = '0';
      setTimeout(() => {
        video.addEventListener('seeked', () => { video.style.opacity = ''; wake(); }, { once: true, signal });
        video.currentTime = TALL_STOPS[scene];
      }, 160);
    }
    wake();
  }

  /* ---- One clock ---- */
  let at: number | null = null, raf = 0, before = 0, world = -1;
  function wake() { if (!raf && !signal.aborted) raf = requestAnimationFrame(tick); }
  function tick(now: number) {
    raf = 0;
    const box = root.getBoundingClientRect(), target = Math.max(0, -box.top / stage.clientHeight), dt = Math.min(0.05, (now - before) / 1000);
    before = now;
    if (box.bottom < 0) { bitmaps.forEach((_, n) => release(n)); drawn = 0; if (!video.paused) video.pause(); at = target; return; }
    let second: number;
    if (tall.matches) {
      at = target;
      void playTo(Math.min(2, Math.round(target)));
      second = video.currentTime;
      if (!video.paused) {
        if (second >= TALL_STOPS[scene]) { video.pause(); if (second > TALL_STOPS[scene] + 0.03) video.currentTime = second = TALL_STOPS[scene]; } // fast playback overshoots
        wake();
      }
    } else {
      void loadFrames();
      const from = at ?? target;
      at = from + (target - from) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - at) < 0.0008) at = target; else wake();
      second = secondAt(at, opening);
      draw(second, target >= at ? 1 : -1);
    }
    for (const c of cues) { const [from, to] = tall.matches ? c.tall : c.wide, x = tall.matches ? second : at; c.el.toggleAttribute('data-on', x >= from && x < to); }
    const w = second > 12.1 ? 2 : second > 6 ? 1 : 0;
    if (w !== world) {
      world = w;
      root.dataset.brand = WORLDS[w].brand; root.dataset.navLabel = WORLDS[w].label; root.dataset.navField = WORLDS[w].field;
      dispatchEvent(new Event(NAV_CONTEXT));
    }
  }

  addEventListener('scroll', wake, { passive: true, signal });
  addEventListener('resize', wake, { signal });
  // Tabbing into a scene that is not on screen goes to it.
  root.addEventListener('focusin', e => {
    const s = (e.target as Element).closest<HTMLElement>('[data-scene]');
    if (s && !s.querySelector('[data-copy]')!.hasAttribute('data-on')) document.getElementById(s.dataset.scene!)?.scrollIntoView({ behavior: 'instant' });
  }, { signal });
  wake();

  return () => {
    ac.abort(); cancelAnimationFrame(raf); bitmaps.forEach((_, n) => release(n)); blobs.clear();
    video.pause(); if (filmUrl) URL.revokeObjectURL(filmUrl);
  };
}
