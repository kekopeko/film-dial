/*
 * Approximate, in-browser preview of a recipe. It is NOT Fujifilm's processing: it nudges white balance,
 * exposure, the film simulation's general character, tone, color, Color Chrome and grain so you can
 * compare looks side by side. Real JPEGs from the camera will differ.
 */
import type { FilmId, Recipe } from './types';

type FilmLook = {
  sat: number;
  contrast: number;
  shadowTint?: [number, number, number];
  highlightTint?: [number, number, number];
  mono?: [number, number, number];
  sepia?: boolean;
  blueSat?: number;
  redSat?: number;
};

const COLOR: Record<string, FilmLook> = {
  provia: { sat: 1.08, contrast: 0.15 },
  velvia: { sat: 1.42, contrast: 0.38 },
  astia: { sat: 1.12, contrast: -0.05 },
  'classic-chrome': { sat: 0.74, contrast: 0.28, shadowTint: [-0.012, 0.0, 0.018], blueSat: 0.75, redSat: 0.85 },
  'pro-neg-hi': { sat: 0.94, contrast: 0.22 },
  'pro-neg-std': { sat: 0.86, contrast: -0.12 },
  'classic-neg': { sat: 0.84, contrast: 0.42, shadowTint: [-0.02, 0.008, 0.024], highlightTint: [0.025, 0.012, -0.022] },
  eterna: { sat: 0.6, contrast: -0.38, shadowTint: [-0.01, 0.006, 0.012] },
  'eterna-bleach': { sat: 0.32, contrast: 0.55 },
  'nostalgic-neg': { sat: 0.96, contrast: 0.1, highlightTint: [0.04, 0.02, -0.03] },
  'reala-ace': { sat: 1.0, contrast: 0.2 },
};

const ACROS: [number, number, number] = [0.3, 0.59, 0.11];
const MONO: Partial<Record<FilmId, FilmLook>> = {
  acros: { sat: 0, contrast: 0.3, mono: ACROS },
  'acros-ye': { sat: 0, contrast: 0.32, mono: [0.42, 0.5, 0.08] },
  'acros-r': { sat: 0, contrast: 0.36, mono: [0.62, 0.33, 0.05] },
  'acros-g': { sat: 0, contrast: 0.3, mono: [0.24, 0.66, 0.1] },
  monochrome: { sat: 0, contrast: 0.12, mono: ACROS },
  'monochrome-ye': { sat: 0, contrast: 0.14, mono: [0.42, 0.5, 0.08] },
  'monochrome-r': { sat: 0, contrast: 0.18, mono: [0.62, 0.33, 0.05] },
  'monochrome-g': { sat: 0, contrast: 0.12, mono: [0.24, 0.66, 0.1] },
  sepia: { sat: 0, contrast: 0.1, mono: ACROS, sepia: true },
};

const lookFor = (f: FilmId): FilmLook => MONO[f] ?? COLOR[f] ?? COLOR.provia;

const KELVIN: Record<string, number> = {
  auto: 5500, daylight: 5500, custom: 5500, shade: 7300, 'fluorescent-1': 6200,
  'fluorescent-2': 4700, 'fluorescent-3': 4100, incandescent: 3100, underwater: 7000,
};

function wbGains(r: Recipe): [number, number, number] {
  const wb = r.whiteBalance;
  const k = wb.mode === 'kelvin' ? wb.kelvin ?? 5500 : KELVIN[wb.mode] ?? 5500;
  // A higher Kelvin setting tells the camera the light is bluer, so it warms the picture.
  const t = Math.max(-3, Math.min(5, (k - 5500) / 1000));
  let gr = 1 + 0.055 * t;
  let gb = 1 - 0.065 * t;
  gr *= 1 + 0.028 * wb.red;
  gb *= 1 + 0.03 * wb.blue;
  return [gr, 1, gb];
}

function evStops(s: string) {
  if (s === '0') return 0;
  const m = s.match(/^([+-])(\d+)(?:\/(\d+))?$/);
  if (!m) return 0;
  const v = m[3] ? Number(m[2]) / Number(m[3]) : Number(m[2]);
  return m[1] === '-' ? -v : v;
}

const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const toGam = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Builds a 256-entry tone curve from film contrast, dynamic range, highlight and shadow settings. */
function toneCurve(r: Recipe, look: FilmLook) {
  const curve = new Float32Array(256);
  const k = look.contrast;
  const shoulder = r.dynamicRange === 'DR400' ? 0.55 : r.dynamicRange === 'DR200' || r.dynamicRange === 'auto' ? 0.7 : 1;
  const drp = r.dynamicRange === 'drp-strong' ? 0.45 : r.dynamicRange === 'drp-weak' ? 0.25 : 0;
  for (let i = 0; i < 256; i++) {
    let x = i / 255;
    const s = x * x * (3 - 2 * x);
    x = k >= 0 ? x + (s - x) * k : x + (x - s) * -k * 0.9;
    // Highlight tone: + makes highlights brighter and harder, − softer.
    x += 0.032 * r.highlight * smooth(0.45, 1, x) * (1 - x * 0.6);
    // Shadow tone: + makes shadows deeper, − lifts them.
    x -= 0.032 * r.shadow * (1 - smooth(0, 0.55, x)) * (0.35 + x);
    // DR settings and D-Range Priority protect highlights.
    if (shoulder < 1 && x > 0.62) x = 0.62 + (x - 0.62) * (0.62 + 0.38 * shoulder);
    if (drp) x = x + (0.5 - x) * drp * Math.abs(2 * x - 1) * 0.6;
    curve[i] = clamp(x);
  }
  return curve;
}

export function simulate(src: ImageData, r: Recipe, seed = 7): ImageData {
  const look = lookFor(r.film);
  const [gr, gg, gb] = wbGains(r);
  const exposure = Math.pow(2, evStops(r.exposure) * 0.85);
  const curve = toneCurve(r, look);
  const sat = look.mono ? 0 : look.sat * (1 + 0.085 * r.color);
  const cce = r.colorChrome === 'strong' ? 0.16 : r.colorChrome === 'weak' ? 0.08 : 0;
  const ccb = r.colorChromeBlue === 'strong' ? 0.22 : r.colorChromeBlue === 'weak' ? 0.11 : 0;
  const grain = r.grain.strength === 'strong' ? 0.075 : r.grain.strength === 'weak' ? 0.042 : 0;
  const big = r.grain.size === 'large';
  const sh = look.shadowTint ?? [0, 0, 0];
  const hi = look.highlightTint ?? [0, 0, 0];
  const lin = new Float32Array(256);
  for (let i = 0; i < 256; i++) lin[i] = toLin(i / 255);

  const { width: w, height: h, data } = src;
  const out = new ImageData(w, h);
  const o = out.data;
  const rng = makeRng(seed);
  const noise = grain ? new Float32Array(big ? Math.ceil(w / 2) * Math.ceil(h / 2) : w * h) : null;
  if (noise) for (let i = 0; i < noise.length; i++) noise[i] = (rng() + rng() + rng() - 1.5) * 1.15;
  const nw = big ? Math.ceil(w / 2) : w;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      // Linear light: white balance and exposure.
      let R = toGam(Math.min(1, lin[data[p]] * gr * exposure));
      let G = toGam(Math.min(1, lin[data[p + 1]] * gg * exposure));
      let B = toGam(Math.min(1, lin[data[p + 2]] * gb * exposure));

      if (look.mono) {
        const L = curve[Math.round(clamp(R * look.mono[0] + G * look.mono[1] + B * look.mono[2]) * 255)];
        R = G = B = L;
        if (look.sepia) {
          R = clamp(L * 1.07 + 0.02);
          G = clamp(L * 0.96 + 0.01);
          B = clamp(L * 0.78);
        }
      } else {
        // Tone curve on luminance, keeping hue.
        const L0 = 0.2126 * R + 0.7152 * G + 0.0722 * B;
        const L1 = curve[Math.round(clamp(L0) * 255)];
        const d = L1 - L0;
        R += d; G += d; B += d;
        const L = L1;
        let s = sat;
        if (look.blueSat && B > R && B > G) s *= look.blueSat;
        if (look.redSat && R > G && R > B) s *= look.redSat;
        R = L + (R - L) * s;
        G = L + (G - L) * s;
        B = L + (B - L) * s;
        // Film character: tint shadows and highlights.
        const ws = 1 - smooth(0, 0.5, L);
        const wh = smooth(0.55, 1, L);
        R += sh[0] * ws + hi[0] * wh;
        G += sh[1] * ws + hi[1] * wh;
        B += sh[2] * ws + hi[2] * wh;
        // Color Chrome Effect: deepens strongly saturated colors.
        if (cce) {
          const chroma = Math.max(R, G, B) - Math.min(R, G, B);
          const f = 1 - cce * chroma * chroma * 1.6;
          R *= f; G *= f; B *= f;
        }
        // Color Chrome FX Blue: deepens blues.
        if (ccb) {
          const blue = Math.max(0, B - Math.max(R, G));
          const f = 1 - ccb * blue * 1.8;
          R *= f; G *= f; B *= 1 - ccb * blue * 0.9;
        }
      }

      if (noise) {
        const L = 0.2126 * R + 0.7152 * G + 0.0722 * B;
        const n = noise[big ? (y >> 1) * nw + (x >> 1) : y * w + x] * grain * (1 - Math.abs(2 * L - 1) * 0.55);
        R += n; G += n; B += n;
      }
      o[p] = clamp(R) * 255;
      o[p + 1] = clamp(G) * 255;
      o[p + 2] = clamp(B) * 255;
      o[p + 3] = 255;
    }
  }
  return out;
}

/** A neutral test strip used until real sample photos exist: lit color patches over a grey ramp. */
export function testStrip(w: number, h: number): ImageData {
  const img = new ImageData(w, h);
  const d = img.data;
  const patches: [number, number, number][] = [
    [226, 178, 150], // light skin
    [150, 98, 72], // dark skin
    [92, 140, 205], // sky
    [80, 128, 62], // foliage
    [198, 52, 46], // red
    [228, 186, 58], // yellow
  ];
  const rampTop = Math.round(h * 0.78);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      let c: [number, number, number];
      if (y >= rampTop) {
        const v = Math.round((x / (w - 1)) * 255);
        c = [v, v, v];
      } else {
        const base = patches[Math.min(patches.length - 1, Math.floor((x / w) * patches.length))];
        // Each patch is lit from top: highlights at the top, shadow at the bottom.
        const light = 1.35 - (y / rampTop) * 1.05;
        c = [base[0] * light, base[1] * light, base[2] * light];
      }
      d[p] = Math.min(255, c[0]);
      d[p + 1] = Math.min(255, c[1]);
      d[p + 2] = Math.min(255, c[2]);
      d[p + 3] = 255;
    }
  }
  return img;
}
