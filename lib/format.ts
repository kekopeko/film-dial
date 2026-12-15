import { FILMS } from '@/data/films';
import { cap } from './compat';
import type { Camera, Recipe, WhiteBalance } from './types';

export const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');

const WB_NAMES: Record<WhiteBalance['mode'], string> = {
  auto: 'Auto', daylight: 'Daylight', shade: 'Shade', 'fluorescent-1': 'Fluorescent 1',
  'fluorescent-2': 'Fluorescent 2', 'fluorescent-3': 'Fluorescent 3', incandescent: 'Incandescent',
  underwater: 'Underwater', custom: 'Custom', kelvin: 'Kelvin',
};

export function whiteBalance(wb: WhiteBalance) {
  const base = wb.mode === 'kelvin' ? `${wb.kelvin}K` : WB_NAMES[wb.mode];
  if (!wb.red && !wb.blue) return base;
  return `${base}, ${signed(wb.red)} Red & ${signed(wb.blue)} Blue`;
}

export function dynamicRange(dr: Recipe['dynamicRange']) {
  if (dr === 'auto') return 'DR Auto';
  if (dr === 'drp-weak') return 'D-Range Priority Weak';
  if (dr === 'drp-strong') return 'D-Range Priority Strong';
  return dr;
}

export function grain(r: Recipe, cam?: Camera) {
  if (r.grain.strength === 'off') return 'Off';
  const s = cap(r.grain.strength);
  if (r.grain.size && (!cam || cam.grainSize)) return `${s}, ${cap(r.grain.size)}`;
  return s;
}

export type Row = { key: string; label: string; value: string };

/** Settings in the order the camera's image quality menu lists them. */
export function settingRows(r: Recipe, cam: Camera): Row[] {
  const rows: Row[] = [
    { key: 'film', label: 'Film Simulation', value: FILMS[r.film].name },
    { key: 'grain', label: 'Grain Effect', value: grain(r, cam) },
  ];
  if (cam.colorChrome) rows.push({ key: 'cce', label: 'Color Chrome Effect', value: cap(r.colorChrome) });
  if (cam.colorChromeBlue) rows.push({ key: 'ccb', label: 'Color Chrome FX Blue', value: cap(r.colorChromeBlue) });
  rows.push(
    { key: 'wb', label: 'White Balance', value: whiteBalance(r.whiteBalance) },
    { key: 'dr', label: 'Dynamic Range', value: dynamicRange(r.dynamicRange) },
    { key: 'hl', label: 'Highlight', value: signed(r.highlight) },
    { key: 'sh', label: 'Shadow', value: signed(r.shadow) },
  );
  if (r.type === 'color') rows.push({ key: 'color', label: 'Color', value: signed(r.color) });
  rows.push(
    { key: 'sharp', label: 'Sharpness', value: signed(r.sharpness) },
    { key: 'nr', label: 'Noise Reduction', value: signed(r.noiseReduction) },
  );
  if (cam.clarity) rows.push({ key: 'clarity', label: 'Clarity', value: signed(r.clarity) });
  rows.push({ key: 'ev', label: 'Exposure compensation', value: r.exposure === '0' ? '0' : r.exposure.replace('-', '−') });
  return rows;
}

const BASE_ISO: Record<number, number> = { 3: 200, 4: 160, 5: 125 };

export function shootingTips(r: Recipe, cam: Camera): string[] {
  const tips: string[] = [];
  const base = BASE_ISO[cam.generation];
  if (r.dynamicRange === 'DR200') tips.push(`DR200 needs ISO ${base * 2} or higher on the ${cam.name}.`);
  if (r.dynamicRange === 'DR400') tips.push(`DR400 needs ISO ${base * 4} or higher on the ${cam.name}.`);
  if (r.exposure !== '0') tips.push(`The author usually shoots it at ${r.exposure.replace('-', '−')} exposure compensation. Adjust to taste.`);
  return tips;
}
