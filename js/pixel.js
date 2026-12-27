// Turns ordinary canvas drawing into chunky, dithered pixel art in the style of early 90s adventure games.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/**
 * draw(ctx) paints in a w × h space. Returns a w × h canvas with hard edges, few colours and ordered dithering.
 * outline: colour of a one-pixel edge drawn round the silhouette, or null.
 * over: drawn this many times larger, then averaged down, so small details survive.
 * tweak(rgba, i): optional last change to each solid pixel.
 */
export function pixelate(w, h, draw, { outline = null, levels = 9, dither = 0.75, over: OVER = 4, tweak } = {}) {
  const big = canvas(w * OVER, h * OVER), b = big.getContext('2d', { willReadFrequently: true });
  b.scale(OVER, OVER);
  draw(b);
  const src = b.getImageData(0, 0, big.width, big.height).data;
  const out = canvas(w, h), o = out.getContext('2d'), img = o.createImageData(w, h), d = img.data;
  const n = OVER * OVER, step = 255 / (levels - 1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, bl = 0, a = 0;
    for (let j = 0; j < OVER; j++) for (let i = 0; i < OVER; i++) {
      const p = ((y * OVER + j) * w * OVER + x * OVER + i) * 4, q = src[p + 3];
      r += src[p] * q; g += src[p + 1] * q; bl += src[p + 2] * q; a += q;
    }
    if (a / n < 120) continue;
    const t = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * step * dither, k = (y * w + x) * 4;
    d[k] = Math.round((r / a + t) / step) * step;
    d[k + 1] = Math.round((g / a + t) / step) * step;
    d[k + 2] = Math.round((bl / a + t) / step) * step;
    d[k + 3] = 255;
    tweak?.(d, k);
  }
  if (outline) {
    const m = [1, 3, 5].map(i => parseInt(outline.slice(i, i + 2), 16)), solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] === 255;
    const edge = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) edge.push((y * w + x) * 4);
    for (const k of edge) { d[k] = m[0]; d[k + 1] = m[1]; d[k + 2] = m[2]; d[k + 3] = 255; }
  }
  o.putImageData(img, 0, 0);
  return out;
}
