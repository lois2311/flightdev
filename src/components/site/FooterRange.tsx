'use client';

import { useEffect, useRef } from 'react';
import MorphMark from './MorphMark';
import * as R from './ridgeline';

// The Cordillera Central seen from Manizales, printed in ordered dither: the name sinks into the range,
// the Nevado del Ruiz rises to its right, valley mist drifts through, and the paper plane takes off from
// the city every cycle, leaving a contrail that dissolves dot by dot.

const TONES = ['#f6f8fb', '#dde9f8', '#b6d0ef', '#7fa9dc', '#3f72b3', '#1d4479', '#0c2340']; // nube to vuelo
const LAYERS = 6;
const SEED = 23;
const PX = 2; // CSS px per dither cell
const MIST = 0.7;
const TAKEOFF = 2600; // ms after the reveal starts
const FLIGHT = 7000;
const CYCLE = 15000;
const PLANE = 26;
const NOSE = 33.5; // MorphMark's plane points ~33.5° above the x axis

function Pin({ label, pinRef }: { label: string; pinRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={pinRef} className="pointer-events-none absolute left-0 top-0 z-[2] opacity-0 transition-opacity duration-700 group-data-[ready]:opacity-100">
      <b className="absolute bottom-[5px] left-[-.5px] h-5 w-px bg-vuelo/55 in-data-flip:hidden" />
      <i className="absolute -left-1 -top-1 size-2 rounded-full bg-nube ring-[1.5px] ring-vuelo" />
      <span data-chip className="absolute bottom-[25px] left-0 in-data-flip:bottom-auto in-data-flip:top-[10px] whitespace-nowrap rounded-[5px] bg-nube/90 px-[7px] pb-1 pt-[5px] font-code text-[10.5px] leading-none tracking-[.06em] text-vuelo ring-1 ring-vuelo/10 backdrop-blur-sm">
        {label}
      </span>
    </div>
  );
}

export default function FooterRange() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const cityRef = useRef<HTMLDivElement>(null);
  const ruizRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current, cv = canvasRef.current, word = wordRef.current, plane = planeRef.current;
    const ctx = cv?.getContext('2d');
    if (!scene || !cv || !word || !plane || !ctx) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pal = new Uint32Array(TONES.map(t => R.pack(R.hex(t))));
    const N = pal.length;
    const k = Array.from({ length: LAYERS }, (_, i) => i / (LAYERS - 1));
    const toneBase = k.map(kk => 0.16 + 0.76 * Math.pow(kk, 1.6));

    let cols = 1, rows = 1, img: ImageData | null = null, buf = new Uint32Array(0);
    let tops: Float32Array[] = [], pools: Float32Array[] = [], shade0 = new Float32Array(0);
    let ruizW = new Float32Array(0), snowRow = new Float32Array(0);
    let colTop = new Float32Array(0), trail = new Float32Array(0), fog = new Float32Array(0);
    let fw = 1, fh = 1;
    let path: number[][] = [[0, 0], [0, 0], [0, 0]];
    let revealAt: number | null = reduced ? -Infinity : null;
    let raf = 0, last = 0, visible = false, ready = false;

    const place = (pin: HTMLDivElement | null, x: number, y: number, w: number) => {
      if (!pin) return;
      pin.style.transform = `translate(${x}px,${y}px)`;
      pin.toggleAttribute('data-flip', y < 52); // no sky above the pin for its label: hang it below
      const chip = pin.querySelector<HTMLElement>('[data-chip]');
      if (chip) chip.style.transform = `translateX(${Math.min(Math.max(x - chip.offsetWidth / 2, 8), w - chip.offsetWidth - 8) - x}px)`;
    };

    const layout = () => {
      const r = scene.getBoundingClientRect(), wr = word.getBoundingClientRect();
      cols = Math.max(8, Math.ceil(r.width / PX));
      rows = Math.max(8, Math.ceil(r.height / PX));
      cv.width = cols; cv.height = rows;
      cv.style.width = `${cols * PX}px`; cv.style.height = `${rows * PX}px`;
      img = ctx.createImageData(cols, rows);
      buf = new Uint32Array(img.data.buffer);

      // The far crests land around the lower third of the wordmark, so the name sinks into the range.
      const wTop = (wr.top - r.top) / PX, wH = wr.height / PX, wRight = (wr.right - r.left) / PX;
      const top = wTop + wH * 0.1, band = rows - top;
      tops = []; pools = [];
      for (let i = 0; i < LAYERS; i++) {
        tops.push(R.ridge(cols, top, rows, i, LAYERS, SEED));
        const pool = new Float32Array(cols);
        for (let x = 0; x < cols; x++) pool[x] = band * (0.08 + 0.42 * k[i]) * (0.45 + 1.1 * R.fbm((x / cols) * 4, i * 5.3, SEED + 9, 2));
        pools.push(pool);
      }

      // The Ruiz rises in the clear sky right of the name; over the letters it is held down to the range.
      const room = cols - wRight;
      const cx = Math.min(cols * 0.9, wRight + room * 0.55), halfW = Math.max(room * 0.9, cols * 0.2);
      const peak = wTop + wH * 0.08, base = top + band * 0.5;
      const v = R.volcano(cols, cx, halfW, peak, base, SEED);
      const t0 = tops[0];
      ruizW = new Float32Array(cols); snowRow = new Float32Array(cols); shade0 = new Float32Array(cols);
      let summit = Math.round(cx);
      for (let x = 0; x < cols; x++) {
        const lim = wTop + wH * 0.5 + (peak - wTop - wH * 0.5) * R.smooth(wRight - 4, wRight + cols * 0.05, x);
        if (v[x] < lim) v[x] = lim - (lim - v[x]) * 0.15;
        ruizW[x] = R.smooth(0, 8, t0[x] - v[x]);
        t0[x] = Math.min(t0[x], v[x]);
        snowRow[x] = peak + (base - peak) * 0.32 * (0.75 + 0.5 * R.fbm(x * 0.03, 2.5, SEED, 3));
        if (ruizW[x] > 0.5 && t0[x] < t0[summit]) summit = x;
      }
      // Glacier light: the west face catches the sun, the east face falls into shadow.
      for (let x = 0; x < cols; x++) shade0[x] = 0.1 + 0.26 * R.smooth(-0.1, 0.45, (x - summit) / halfW);

      // Manizales sits on a ridge top: the highest visible crest of the second-nearest ridge, left of centre.
      const L = LAYERS - 2;
      let city = -1;
      for (let x = Math.round(cols * 0.14); x < cols * 0.42; x++) {
        let seen = true;
        for (let j = L + 1; j < LAYERS; j++) if (tops[j][x] < tops[L][x]) seen = false;
        if (seen && (city < 0 || tops[L][x] < tops[L][city])) city = x;
      }
      if (city < 0) city = Math.round(cols * 0.26);
      const cityY = tops[L][city];

      place(cityRef.current, city * PX, cityY * PX, r.width);
      place(ruizRef.current, summit * PX, t0[summit] * PX, r.width);
      // Take off from the city, climb across the name and leave over the Ruiz.
      path = [[city, cityY - 3], [cols * 0.52, wTop + wH * 0.1], [cols + 24, Math.max(6, t0[summit] - 28)]];

      colTop = new Float32Array(LAYERS * cols);
      trail = new Float32Array(cols * rows);
      fw = (cols >> 1) + 2; fh = (rows >> 1) + 2;
      fog = new Float32Array(fw * fh);
    };

    const flight = (now: number) => {
      if (reduced) return { e: 0.52, t: 0.52, fade: 1 };
      if (revealAt === null) return null;
      const a = now - revealAt - TAKEOFF;
      if (a < 0) return null;
      const ph = a % CYCLE, t = Math.min(1, ph / FLIGHT);
      return { e: 0.5 - 0.5 * Math.cos(Math.PI * t), t, fade: 1 - R.smooth(FLIGHT, FLIGHT + 2600, ph) };
    };

    const fly = (now: number) => {
      const f = flight(now);
      if (!f || f.t >= 1) { plane.style.opacity = '0'; return; }
      const [x, y, dx, dy] = R.quad(path[0], path[1], path[2], f.e);
      plane.style.opacity = String(R.smooth(0, 0.03, f.t));
      plane.style.transform = `translate(${x * PX - PLANE / 2}px,${y * PX - PLANE / 2}px) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI + NOSE}deg)`;
    };

    const draw = (now: number) => {
      if (!img) return;
      const age = revealAt === null ? -1 : now - revealAt;

      // Valley mist: a wide, slow fractal field at half resolution.
      const fogT = reduced ? 0 : (now / 1000) * 0.04;
      const sx = 9 / cols, sy = 4.4 / rows;
      for (let gy = 0; gy < fh; gy++) {
        const ny = gy * sy;
        for (let gx = 0; gx < fw; gx++) {
          const nx = gx * sx + fogT;
          const warp = R.noise(nx * 0.45 - fogT * 0.6, ny * 0.8, 77) * 0.6;
          fog[gy * fw + gx] = R.smooth(0.3, 0.74, R.fbm(nx + warp, ny + warp * 0.4, 31, 3));
        }
      }

      // Each ridge develops back to front, climbing a few cells as its dither comes up.
      const rev = k.map((_, i) => (age < 0 ? 0 : R.ease((age - 380 - i * 170) / 1300)));
      const rise = rev.map(v => (1 - v) * rows * 0.09);
      for (let i = 0; i < LAYERS; i++) for (let x = 0; x < cols; x++) colTop[i * cols + x] = tops[i][x] + rise[i];
      const lift = age < 0 ? 1 : 1 - R.ease((age - 900) / 1800);

      // The contrail: the last stretch of the path behind the plane, thin at the nose and widening as it fades.
      trail.fill(0);
      const f = flight(now);
      if (f) {
        const e0 = Math.max(0, f.e - 0.36), span = f.e - e0;
        for (let j = 0; j <= 220 && span > 0; j++) {
          const a = (j / 220) * f.fade;
          const [px, py] = R.quad(path[0], path[1], path[2], e0 + (span * j) / 220);
          const rr = a > 0.7 ? 0 : a > 0.35 ? 1 : 2;
          for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
            const tx = Math.round(px) + dx, ty = Math.round(py) + dy;
            if (dx * dx + dy * dy > rr * rr + 0.5 || tx < 0 || ty < 0 || tx >= cols || ty >= rows) continue;
            const idx = ty * cols + tx;
            if (a > trail[idx]) trail[idx] = a;
          }
        }
      }

      for (let y = 0; y < rows; y++) {
        const frow = (y >> 1) * fw, by = (y & 7) * 8, row = y * cols;
        for (let x = 0; x < cols; x++) {
          const b = R.BAYER[by + (x & 7)];
          let L = -1;
          for (let i = LAYERS - 1; i >= 0; i--) if (rev[i] > 0.01 && y >= colTop[i * cols + x]) { L = i; break; }
          if (L < 0) {
            // Sky stays transparent so the wordmark shows; only the contrail prints on it.
            const tr = trail[row + x];
            const ix = tr > 0.02 ? R.dither(tr * 0.45, N, b) : 0;
            buf[row + x] = ix ? pal[ix] : 0;
            continue;
          }
          const kk = k[L], d = y - colTop[L * cols + x], depth = pools[L][x];
          const rw = L === 0 ? ruizW[x] : 0;
          let mk = 0.95 - 0.5 * kk, tone: number;
          if (rw > 0.5 && y < snowRow[x] + rise[0] + (b - 0.5) * 8) {
            // Glacier, with a dithered rim against the sky.
            tone = shade0[x];
            if (d < 2) tone += 0.2;
            mk *= 0.3;
          } else {
            const base = toneBase[L] + (0.46 - toneBase[L]) * rw;
            tone = base * (1 - R.smooth(0, depth, d) * (0.88 - 0.45 * kk));
            const sl = (tops[L][Math.min(cols - 1, x + 2)] - tops[L][Math.max(0, x - 2)]) * 0.06;
            tone += (sl < -0.2 ? -0.2 : sl > 0.2 ? 0.2 : sl) * (1 - R.smooth(0, depth * 0.5, d));
            tone += (R.hash(x + Math.round(colTop[L * cols + x] * 7), d | 0, L) - 0.5) * 0.07 * kk;
            mk *= 1 - 0.5 * rw;
          }
          tone *= rev[L];
          if (tone > 0.93) tone = 0.93;
          let m = fog[frow + (x >> 1)] * MIST * mk + lift * 0.55;
          if (m > 1) m = 1;
          tone = tone * (1 - m) + 0.09 * m * (1 - lift);
          buf[row + x] = pal[R.dither(tone, N, b)];
        }
      }
      ctx.putImageData(img, 0, 0);

      if (!ready && age > 3200) { ready = true; scene.dataset.ready = ''; }
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible || reduced) return;
      if (now - last > 32) { draw(now); last = now; } // the mist is slow enough for ~30fps; the plane runs every frame
      fly(now);
      raf = requestAnimationFrame(loop);
    };
    const redraw = () => { layout(); draw(performance.now()); fly(performance.now()); };

    redraw();
    const ro = new ResizeObserver(redraw);
    ro.observe(scene);
    ro.observe(word); // the wordmark changes size when its font arrives
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && revealAt === null && e.intersectionRatio >= 0.15) revealAt = performance.now();
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }, { threshold: [0, 0.15] });
    io.observe(scene);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);

  return (
    <div ref={sceneRef} aria-hidden="true" className="group relative mt-6 h-[clamp(300px,34vw,560px)] select-none overflow-hidden">
      <p className="gutter absolute inset-x-0 top-[clamp(56px,5vw,72px)] m-0">
        <span className="mx-auto block max-w-[1440px]">
          <span ref={wordRef} className="inline-block font-grotesk text-[clamp(4.5rem,15vw,16rem)] font-semibold leading-[.8] tracking-[-.06em]">flightdev</span>
        </span>
      </p>
      <canvas ref={canvasRef} className="absolute left-0 top-0 block [image-rendering:pixelated]" />
      <div ref={planeRef} className="absolute left-0 top-0 z-[3] opacity-0 will-change-transform">
        <MorphMark brand="flightdev" fold="#0C2340" size={PLANE} />
      </div>
      <Pin pinRef={cityRef} label="Manizales · 2.150 m" />
      <Pin pinRef={ruizRef} label="Nevado del Ruiz · 5.321 m" />
    </div>
  );
}
