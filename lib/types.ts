export type FilmId =
  | 'provia' | 'velvia' | 'astia' | 'classic-chrome' | 'pro-neg-hi' | 'pro-neg-std'
  | 'classic-neg' | 'eterna' | 'eterna-bleach' | 'nostalgic-neg' | 'reala-ace'
  | 'acros' | 'acros-ye' | 'acros-r' | 'acros-g'
  | 'monochrome' | 'monochrome-ye' | 'monochrome-r' | 'monochrome-g' | 'sepia';

export type Strength = 'off' | 'weak' | 'strong';

export type WhiteBalance = {
  mode: 'auto' | 'daylight' | 'shade' | 'fluorescent-1' | 'fluorescent-2' | 'fluorescent-3'
    | 'incandescent' | 'underwater' | 'custom' | 'kelvin';
  kelvin?: number;
  red: number;
  blue: number;
};

export type Recipe = {
  id: string;
  slug: string;
  name: string;
  creator: string;
  /** Sensor generation the author made it on: 3 = X-Trans III, 4 = X-Trans IV, 5 = X-Trans V */
  designedFor: number;
  type: 'color' | 'bw';
  film: FilmId;
  grain: { strength: Strength; size: 'small' | 'large' | null };
  colorChrome: Strength;
  colorChromeBlue: Strength;
  whiteBalance: WhiteBalance;
  dynamicRange: 'DR100' | 'DR200' | 'DR400' | 'auto' | 'drp-weak' | 'drp-strong';
  highlight: number;
  shadow: number;
  color: number;
  sharpness: number;
  noiseReduction: number;
  clarity: number;
  exposure: string;
  source: string;
  link?: string;
};

export type Camera = {
  id: string;
  name: string;
  /** Group used to explain compatibility in plain words */
  group: 'x-trans-3' | 'x-trans-4-early' | 'x-trans-4' | 'x-trans-5';
  generation: 3 | 4 | 5;
  films: FilmId[];
  colorChrome: boolean;
  colorChromeBlue: boolean;
  clarity: boolean;
  grainSize: boolean;
  drPriority: boolean;
};
