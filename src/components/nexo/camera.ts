/** A part of a capture, in fractions of it: x, y, width, height. */
export type Box = readonly [number, number, number, number];

const PAD = 0.03;

/**
 * Where a capture has to sit inside its frame so that `box` fills it. The capture covers the frame, never shows an edge
 * and never grows past `sharpest` frame widths, so its text stays crisp. Lengths come in frame widths (100cqw).
 */
export function camera(ratio: number, frame: number, [x, y, w, h]: Box, sharpest: number) {
  const wide = Math.max(1, ratio / frame);
  const [tall, view] = [wide / ratio, 1 / frame];
  const zoom = Math.max(1, Math.min(1 / (w * wide + 2 * PAD), view / (h * tall + 2 * PAD), sharpest / wide));
  const place = (centre: number, size: number, room: number) => Math.min(0, Math.max(room - size * zoom, room / 2 - centre * size * zoom));
  return { wide, zoom, x: place(x + w / 2, wide, 1), y: place(y + h / 2, tall, view) };
}
