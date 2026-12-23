// Scroll engine for the home's paper stage. One sheet is Vendra's receipt, FlightDev's plane and Nexo's work order.
// Wide screens: scroll position picks a frame of the film and draws it on a canvas (reversible, never blocks scroll).
// Tall screens: each scene rests on a still. Going down, the vertical film plays from one to the next; going up crosses
// to the still at once, because a phone takes up to a second to seek and nothing may wait for that.
// Assets live in public/papel/v2 (cached for a year: a new film needs a new folder). Recipe: docs/video/el-papel/GUION.md.

import { NAV_CONTEXT } from '@/lib/fx';

export const DIR = '/papel/v2';
/** Same query as the `max-aspect-ratio` blocks in paper.module.css. */
export const TALL = '(max-aspect-ratio: 5/4)';
const FPS = 24;

/** Frames of the 24 fps film that exist on disk: all of them where the sheet folds, one of every two or four elsewhere. */
export const FRAMES: readonly number[] = [[1, 100, 1], [101, 180, 2], [181, 250, 4], [251, 384, 2], [385, 440, 1], [441, 501, 2]]
  .flatMap(([from, to, step]) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step));

/** Frames where a scene is read standing still. They also exist at 2560 px (/x) for dense screens: moving, 1920 is plenty. */
export const SHARP: readonly number[] = FRAMES.filter(n => n === 20 || n === 49 || (n >= 193 && n <= 255) || (n >= 481 && n <= 493));

// Screens scrolled -> second of the film. Where the second barely moves, the sheet waits still to be read.
const ROUTE: readonly (readonly [number, number])[] = [[0, 0.8], [0.7, 2], [1.5, 2], [2.6, 8], [3.4, 10.6], [4.55, 20], [5.5, 20.5]];
export function secondAt(screens: number, opening = 1): number {
  const last = ROUTE[ROUTE.length - 1];
  if (screens >= last[0]) return last[1];
  const i = Math.max(1, ROUTE.findIndex(p => p[0] > screens)), [a, b] = [ROUTE[i - 1], ROUTE[i]];
  const start = i === 1 ? a[1] * opening : a[1]; // on load the printer runs from 0 to its resting second
  return start + (b[1] - start) * Math.max(0, (screens - a[0]) / (b[0] - a[0]));
}

export const frameAt = (second: number) => Math.round(second * FPS) + 1;
/** Frames the picture may lag behind the scroll before a scene's text waits for it, and before the ink leaves the sheet. */
const LAG = { text: 30, ink: 2 };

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
  const cues = [...root.querySelectorAll<HTMLElement>('[data-wide]')].map(el => ({ el, wide: range(el.dataset.wide!), tall: range(el.dataset.tall!), lag: el.closest('[data-ink]') ? LAG.ink : LAG.text }));

  /* ---- Frames ---- */
  // Kept as Blobs: createImageBitmap(blob) decodes off the main thread; from an image element it blocks it (15 fps against 60).
  const blobs = new Map<number, Blob>(), bitmaps = new Map<number, ImageBitmap | null>();
  let drawn = 1, decoding = 0, loading = false, opening = 0, crisp = 0;
  const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const dense = !saver && canvas.clientWidth * devicePixelRatio > 1920;
  if (dense) { canvas.width = 2560; canvas.height = 1440; }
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
    const queue = [...FRAMES.filter((_, i) => i % 8 === 0), ...(saver ? [] : FRAMES)];
    await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length && !signal.aborted) await load(queue.shift()!); }));
  }

  let last = 0;
  function draw(second: number) {
    const target = frameAt(second);
    let i = FRAMES.findIndex(n => n >= target);
    if (i < 0) i = FRAMES.length - 1;
    // Looks ahead in steps as long as the last one: in a fast scroll the next few frames are already behind when they decode.
    const step = i - last, stride = Math.min(10, Math.abs(step)) || 1, direction = step < 0 ? -1 : 1, reach = 8 * stride + 6;
    last = i;
    for (const k of [0, 1, 2, 3, 4, 5, 6, 7, 8, -1, -2]) {
      const n = FRAMES[i + k * stride * direction];
      if (decoding >= 6 || !blobs.has(n) || bitmaps.has(n)) continue;
      decoding++; bitmaps.set(n, null);
      createImageBitmap(blobs.get(n)!)
        .then(b => { if (bitmaps.has(n) && !signal.aborted) bitmaps.set(n, b); else b.close(); }, () => { bitmaps.delete(n); })
        .finally(() => { decoding--; wake(); });
    }
    let best = drawn;
    for (const [n, b] of bitmaps) {
      if (b && Math.abs(n - target) < Math.abs(best - target)) best = n;
      if (Math.abs(FRAMES.indexOf(n) - i) > reach && n !== best) release(n);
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

  /* ---- Vertical film ---- */
  const stills = [...root.querySelectorAll<HTMLElement>('[data-still]')];
  let scene = -1, still = -1, ready = false, filmUrl = '';
  /** Shows still `n`, or the film with -1. Those before it stay ready underneath, so a crossfade never lets the film through. */
  const cover = (n: number) => {
    still = n;
    stage.toggleAttribute('data-film', n < 0);
    stills.forEach((el, i) => { if (i > n) delete el.dataset.show; else el.dataset.show = i === n ? 'top' : 'under'; });
    wake();
  };
  /** The scene as a picture, now. The film finds its place underneath, however long the phone takes. */
  function rest(n: number) {
    cover(n);
    video.pause();
    if (ready && Math.abs(video.currentTime - TALL_STOPS[n]) > 0.05) video.currentTime = TALL_STOPS[n];
  }
  // Fetched whole (1 MB), so that playing never waits on the network.
  const loadFilm = () => {
    if (filmUrl) return;
    filmUrl = 'loading';
    fetch(`${DIR}/vertical${video.canPlayType('video/mp4; codecs="av01.0.08M.08"') ? '.av1' : ''}.mp4`, { signal }).then(r => r.blob()).then(b => {
      video.addEventListener('loadeddata', () => { ready = true; if (still < 0) void go(scene); else rest(still); }, { once: true, signal });
      video.src = filmUrl = URL.createObjectURL(b);
      video.load();
    }).catch(() => { if (scene >= 0) rest(scene); }); // the stills tell the same story
  };
  async function go(next: number) {
    const from = scene, stop = TALL_STOPS[next], at = video.currentTime;
    scene = next;
    if (!ready && from < 0 && next === 0) return; // first load: the poster stays until the printer can run
    const placed = still < 0 || Math.abs(at - TALL_STOPS[still]) < 0.1; // the film is where the picture says
    if (!ready || next < from || video.seeking || !placed || at > stop) return rest(next);
    video.playbackRate = Math.min(4, Math.max(1.2, (stop - at) / 3.6)); // every step takes about 3.6 s
    try {
      await video.play();
      if (next === scene) cover(-1);
    } catch {
      if (next === scene) rest(next); // low-power mode refuses autoplay
    }
  }
  // The phone stops the film on its own (another tab, a call): never leave a half-folded sheet without its text.
  video.addEventListener('pause', () => { if (still < 0 && ready && scene >= 0) rest(scene); }, { signal });

  /* ---- One clock ---- */
  let at: number | null = null, raf = 0, before = 0, world = -1;
  function wake() { if (!raf && !signal.aborted) raf = requestAnimationFrame(tick); }
  function tick(now: number) {
    raf = 0;
    const box = root.getBoundingClientRect(), target = Math.max(0, -box.top / stage.clientHeight), dt = Math.min(0.05, (now - before) / 1000);
    before = now;
    if (box.bottom < 0) {
      bitmaps.forEach((_, n) => release(n));
      at = target;
      // Out of sight below the stage: it waits on its last scene, the first one seen on the way back up.
      if (tall.matches && still !== 2) { scene = 2; rest(2); }
      return;
    }
    let second: number, behind = 0;
    if (tall.matches) {
      at = target;
      loadFilm();
      const next = Math.min(2, Math.round(target));
      if (next !== scene) void go(next);
      else if (still < 0 && !video.paused) { if (video.currentTime >= TALL_STOPS[scene]) rest(scene); else wake(); }
      second = still < 0 ? video.currentTime : TALL_STOPS[still];
    } else {
      void loadFrames();
      const from = at ?? target;
      at = from + (target - from) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - at) < 0.0008) at = target; else wake();
      second = secondAt(at, opening);
      draw(second);
      behind = Math.abs(drawn - frameAt(second));
      second = (drawn - 1) / FPS; // from here on, what is on screen
    }
    // The picture can lag behind the scroll: a scene's text waits for it, unless there is nothing left to wait for.
    const settled = at === target && !decoding;
    if (settled && dense && !tall.matches && opening === 1 && crisp !== drawn && SHARP.includes(drawn)) void sharpen(drawn);
    for (const c of cues) {
      const [from, to] = tall.matches ? c.tall : c.wide, x = tall.matches ? second : at;
      c.el.toggleAttribute('data-on', x >= from && x < to && (behind <= c.lag || (settled && c.lag === LAG.text)));
    }
    const w = second > 12.1 ? 2 : second > 6 ? 1 : 0;
    if (w !== world) {
      world = w;
      root.dataset.brand = WORLDS[w].brand; root.dataset.navLabel = WORLDS[w].label; root.dataset.navField = WORLDS[w].field;
      dispatchEvent(new Event(NAV_CONTEXT));
    }
  }

  addEventListener('scroll', wake, { passive: true, signal });
  addEventListener('resize', wake, { signal });
  // Tabbing into a scene that is not on screen goes to it. Only the keyboard: a clicked link gets its focus back when the tab does.
  root.addEventListener('focusin', e => {
    const s = (e.target as Element).closest<HTMLElement>('[data-scene]');
    if (s && (e.target as Element).matches(':focus-visible') && !s.querySelector('[data-copy]')!.hasAttribute('data-on')) document.getElementById(s.dataset.scene!)?.scrollIntoView({ behavior: 'instant' });
  }, { signal });
  wake();

  return () => {
    ac.abort(); cancelAnimationFrame(raf); bitmaps.forEach((_, n) => release(n)); blobs.clear();
    video.pause(); URL.revokeObjectURL(filmUrl);
  };
}
