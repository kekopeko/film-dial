import type { Camera, FilmId } from '@/lib/types';

/*
 * What each camera can set in its JPEG menu. This table decides which recipes a camera can shoot,
 * so corrections are very welcome: open a pull request with a source (manual or firmware notes).
 */

const X3_FILMS: FilmId[] = [
  'provia', 'velvia', 'astia', 'classic-chrome', 'pro-neg-hi', 'pro-neg-std',
  'acros', 'acros-ye', 'acros-r', 'acros-g', 'monochrome', 'monochrome-ye', 'monochrome-r', 'monochrome-g', 'sepia',
];
const X4_EARLY_FILMS: FilmId[] = [...X3_FILMS, 'eterna'];
const X4_FILMS: FilmId[] = [...X4_EARLY_FILMS, 'classic-neg', 'eterna-bleach'];
const X5_FILMS: FilmId[] = [...X4_FILMS, 'nostalgic-neg', 'reala-ace'];

const x3 = (id: string, name: string, extra: Partial<Camera> = {}): Camera => ({
  id, name, group: 'x-trans-3', generation: 3, films: X3_FILMS,
  colorChrome: false, colorChromeBlue: false, clarity: false, grainSize: false, drPriority: false, ...extra,
});
const x4early = (id: string, name: string): Camera => ({
  id, name, group: 'x-trans-4-early', generation: 4, films: X4_EARLY_FILMS,
  colorChrome: true, colorChromeBlue: false, clarity: false, grainSize: false, drPriority: false,
});
const x4 = (id: string, name: string): Camera => ({
  id, name, group: 'x-trans-4', generation: 4, films: X4_FILMS,
  colorChrome: true, colorChromeBlue: true, clarity: true, grainSize: true, drPriority: true,
});
const x5 = (id: string, name: string): Camera => ({
  id, name, group: 'x-trans-5', generation: 5, films: X5_FILMS,
  colorChrome: true, colorChromeBlue: true, clarity: true, grainSize: true, drPriority: true,
});

export const CAMERAS: Camera[] = [
  x4early('x-t30', 'X-T30'),
  x4early('x-t3', 'X-T3'),
  x4('x-t30-ii', 'X-T30 II'),
  x4('x-t4', 'X-T4'),
  x4('x-s10', 'X-S10'),
  x4('x-e4', 'X-E4'),
  x4('x100v', 'X100V'),
  x4('x-pro3', 'X-Pro3'),
  x5('x-t5', 'X-T5'),
  x5('x100vi', 'X100VI'),
  x5('x-t50', 'X-T50'),
  x5('x-s20', 'X-S20'),
  x5('x-m5', 'X-M5'),
  x5('x-e5', 'X-E5'),
  x5('x-t30-iii', 'X-T30 III'),
  x5('x-h2', 'X-H2'),
  x5('x-h2s', 'X-H2S'),
  x3('x-h1', 'X-H1', { films: X4_EARLY_FILMS }),
  x3('x-t2', 'X-T2'),
  x3('x-t20', 'X-T20'),
  x3('x-pro2', 'X-Pro2'),
  x3('x100f', 'X100F'),
  x3('x-e3', 'X-E3'),
];

export const DEFAULT_CAMERA = 'x-t30';

export const GROUP_LABELS: Record<Camera['group'], string> = {
  'x-trans-4-early': 'X-Trans IV, first generation',
  'x-trans-4': 'X-Trans IV',
  'x-trans-5': 'X-Trans V and X-Processor 5',
  'x-trans-3': 'X-Trans III',
};

export const cameraById = (id: string | null | undefined) =>
  CAMERAS.find((c) => c.id === id) ?? CAMERAS.find((c) => c.id === DEFAULT_CAMERA)!;
