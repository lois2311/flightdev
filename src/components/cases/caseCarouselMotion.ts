import { createCarouselWebgl } from './caseCarouselWebgl';

const FRAME_MS = 1000 / 60;
const IDLE_DELAY = 1800;
const SNAP_DELAY = 120;
const FRICTION = 0.865;
const INERTIA_END = 0.2;
const ENTRANCE_END = 850;

type CarouselOptions = {
  viewport: HTMLElement;
  surface: HTMLElement;
  strip: HTMLElement;
  firstTile: HTMLElement;
  urls: readonly string[];
  signal: AbortSignal;
  onReady: () => void;
  onFailure: () => void;
};

export type CarouselMotion = { setActive: (active: boolean) => void; dispose: () => void };

function centered(value: number, length: number) {
  return value - Math.floor(value / length + 0.5) * length;
}

function easeOut(value: number) {
  const progress = Math.max(0, Math.min(1, value));
  return 1 - (1 - progress) ** 3;
}

export async function createCarouselMotion({
  viewport, surface, strip, firstTile, urls, signal, onReady, onFailure,
}: CarouselOptions): Promise<CarouselMotion> {
  const images = await Promise.all(urls.map(async (url) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  }));
  signal.throwIfAborted();

  const webgl = createCarouselWebgl(viewport, surface, firstTile, images, onFailure);
  const events = new AbortController();
  const listenerOptions = { signal: events.signal };
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motionPreference.matches;
  let hovered = window.matchMedia('(hover: hover)').matches && viewport.matches(':hover');
  let active = false;
  let ready = false;
  let needsLayout = true;
  let needsPaint = true;
  let frameId = 0;
  let previousTime: number | undefined;
  let elapsed = 0;
  let entered = reduced ? ENTRANCE_END : 0;
  let lastInput = 0;
  let snapAt = Infinity;
  let pitch = 0;
  let cardHeight = 0;
  let current = 0;
  let target = 0;
  let inertia = 0;
  let shrink = 0;
  let drifting = false;
  let drag: { id: number; x: number; time: number; velocity: number } | undefined;

  function resize() {
    const { width, height } = viewport.getBoundingClientRect();
    const tile = firstTile.getBoundingClientRect();
    if (!width || !height || !tile.width) return false;

    const nextPitch = tile.width + parseFloat(getComputedStyle(strip).columnGap);
    const ratio = pitch ? nextPitch / pitch : 1;
    current *= ratio;
    target *= ratio;
    inertia *= ratio;
    pitch = nextPitch;
    cardHeight = tile.height;
    webgl.resize(width, height, tile.width, cardHeight);
    needsLayout = false;
    needsPaint = true;
    return true;
  }

  function markInput() {
    lastInput = elapsed;
    inertia = 0;
    snapAt = Infinity;
    drifting = false;
  }

  function finishDrag(useMomentum: boolean) {
    if (!drag) return;
    const { id, time, velocity } = drag;
    drag = undefined;
    delete viewport.dataset.dragging;
    if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);

    markInput();
    if (useMomentum && !reduced && performance.now() - time < 80 && Math.abs(velocity) > INERTIA_END) {
      inertia = velocity;
    } else {
      snapAt = elapsed + SNAP_DELAY;
    }
  }

  function onPointerDown(event: PointerEvent) {
    if (!ready || !active || !event.isPrimary || event.button !== 0 || drag) return;
    if (drifting) target = current;
    markInput();
    drag = { id: event.pointerId, x: event.clientX, time: performance.now(), velocity: 0 };
    viewport.setPointerCapture(event.pointerId);
    viewport.dataset.dragging = 'true';
  }

  function onPointerMove(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
    const now = performance.now();
    const movement = drag.x - event.clientX;
    const speed = movement * FRAME_MS / Math.max(4, now - drag.time);
    target += movement;
    drag.x = event.clientX;
    drag.time = now;
    drag.velocity += (Math.max(-100, Math.min(100, speed)) - drag.velocity) * 0.55;
  }

  function onPointerEnd(event: PointerEvent) {
    if (drag?.id === event.pointerId) finishDrag(event.type === 'pointerup');
  }

  function onWheel(event: WheelEvent) {
    if (!ready || !active || drag || event.ctrlKey) return;
    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    const movement = horizontal ? event.deltaX : event.deltaY;
    if (!movement) return;

    // Leave vertical page scrolling available while a wheel moves the strip.
    if (horizontal || event.shiftKey) event.preventDefault();
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
      : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? viewport.clientWidth : 1;
    markInput();
    target += movement * unit;
    snapAt = elapsed + SNAP_DELAY;
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!ready || !active || !pitch || drag || event.altKey || event.ctrlKey || event.metaKey) return;
    const index = Math.round(target / pitch);
    const loop = pitch * images.length;
    switch (event.key) {
      case 'ArrowLeft': target = (index - 1) * pitch; break;
      case 'ArrowRight': target = (index + 1) * pitch; break;
      case 'Home': target = Math.round(current / loop) * loop; break;
      default: return;
    }
    event.preventDefault();
    markInput();
  }

  function onPreference() {
    reduced = motionPreference.matches;
    if (!reduced) return;
    entered = ENTRANCE_END;
    if (inertia) snapAt = elapsed;
    inertia = 0;
    shrink = 0;
    needsPaint = true;
  }

  function drawFrame(now: number) {
    const frames = previousTime === undefined ? 0 : Math.min((now - previousTime) / 1000, 0.05) * 60;
    previousTime = now;
    elapsed += frames * FRAME_MS;

    if (needsLayout && !resize()) return;
    if (inertia) {
      const decay = FRICTION ** frames;
      target += inertia * (1 - decay) / (1 - FRICTION);
      inertia *= decay;
      lastInput = elapsed;
      if (Math.abs(inertia) < INERTIA_END) {
        inertia = 0;
        snapAt = elapsed + SNAP_DELAY;
      }
    }
    if (elapsed >= snapAt) {
      target = Math.round(target / pitch) * pitch;
      snapAt = Infinity;
    }
    const canDrift = !reduced && !hovered && !drag && document.activeElement !== viewport && elapsed - lastInput >= IDLE_DELAY;
    if (canDrift) target += 0.48 * frames;
    else if (drifting) target = current;
    drifting = canDrift;

    const previousPosition = current;
    const previousShrink = shrink;
    const previousEntrance = entered;
    current = reduced ? target : current + (target - current) * (1 - 0.91 ** frames);
    if (Math.abs(target - current) < 0.05) current = target;
    const speed = frames > 0 ? Math.abs(current - previousPosition) / frames : 0;
    const wantedShrink = reduced ? 0 : Math.min(1, speed / 60) * 0.07;
    const shrinkResponse = wantedShrink > shrink ? 0.25 : 0.06;
    shrink += (wantedShrink - shrink) * (1 - (1 - shrinkResponse) ** frames);
    if (Math.abs(wantedShrink - shrink) < 0.0001) shrink = wantedShrink;
    entered = Math.min(ENTRANCE_END, entered + frames * FRAME_MS);

    const moved = current !== previousPosition;
    const loop = pitch * images.length;
    const wrapped = centered(current, loop);
    target += wrapped - current;
    current = wrapped;
    if (!needsPaint && !moved && shrink === previousShrink && entered === previousEntrance) return;

    const lens = easeOut((entered - 350) / 500);
    webgl.draw(lens, (frame, index, copy) => {
      const entranceTime = entered - index * 42;
      const rise = easeOut(entranceTime / 370);
      const grow = easeOut((entranceTime - 130) / 390);
      frame.position.set(centered(index * pitch - current, loop) + copy * loop, -(1 - rise) * cardHeight * 0.55, 0);
      frame.scale.set(1 - shrink, (0.8 + grow * 0.2) * (1 - shrink), 1);
    });
    needsPaint = false;
    if (!ready) {
      ready = true;
      onReady();
    }
  }

  function frame(now: number) {
    frameId = 0;
    try {
      drawFrame(now);
    } catch {
      onFailure();
    }
    if (active) frameId = requestAnimationFrame(frame);
  }

  function setActive(next: boolean) {
    if (next === active) return;
    active = next;
    previousTime = undefined;
    if (active) {
      frameId = requestAnimationFrame(frame);
    } else {
      cancelAnimationFrame(frameId);
      finishDrag(false);
    }
  }

  function queueResize() { needsLayout = true; }

  const observer = new ResizeObserver(queueResize);
  observer.observe(viewport);
  window.addEventListener('resize', queueResize, listenerOptions);
  motionPreference.addEventListener('change', onPreference, listenerOptions);
  viewport.addEventListener('pointerenter', (event) => { hovered = event.pointerType !== 'touch'; }, listenerOptions);
  viewport.addEventListener('pointerleave', () => { hovered = false; }, listenerOptions);
  viewport.addEventListener('pointerdown', onPointerDown, listenerOptions);
  viewport.addEventListener('pointermove', onPointerMove, listenerOptions);
  viewport.addEventListener('pointerup', onPointerEnd, listenerOptions);
  viewport.addEventListener('pointercancel', onPointerEnd, listenerOptions);
  viewport.addEventListener('lostpointercapture', onPointerEnd, listenerOptions);
  viewport.addEventListener('wheel', onWheel, { ...listenerOptions, passive: false });
  viewport.addEventListener('keydown', onKeyDown, listenerOptions);

  return {
    setActive,
    dispose() {
      setActive(false);
      events.abort();
      observer.disconnect();
      webgl.dispose();
    },
  };
}
