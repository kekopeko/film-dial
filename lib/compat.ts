import { FILMS } from '@/data/films';
import type { Camera, Recipe } from './types';

export type Compat = {
  status: 'ready' | 'tweak' | 'no';
  /** Settings the camera doesn't have — the recipe can't be shot as written */
  blockers: string[];
  /** Small changes that keep the look */
  tweaks: string[];
};

export function checkCompat(r: Recipe, cam: Camera): Compat {
  const blockers: string[] = [];
  const tweaks: string[] = [];

  if (!cam.films.includes(r.film)) blockers.push(`The ${cam.name} doesn't have the ${FILMS[r.film].name} film simulation.`);
  if (r.colorChrome !== 'off' && !cam.colorChrome) blockers.push(`Uses Color Chrome Effect, which the ${cam.name} doesn't have.`);
  if (r.colorChromeBlue !== 'off' && !cam.colorChromeBlue) blockers.push(`Uses Color Chrome FX Blue, which the ${cam.name} doesn't have.`);
  if (r.clarity !== 0 && !cam.clarity) blockers.push(`Uses Clarity, which the ${cam.name} doesn't have.`);
  if (r.dynamicRange.startsWith('drp') && !cam.drPriority) blockers.push(`Uses D-Range Priority, which the ${cam.name} doesn't have.`);

  if (r.grain.strength !== 'off' && r.grain.size && !cam.grainSize)
    tweaks.push(`The ${cam.name} has no grain size setting. Set Grain Effect to ${cap(r.grain.strength)} and skip the size.`);
  if (r.designedFor === 4 && cam.generation === 5 && r.type === 'color')
    tweaks.push('Made on X-Trans IV. X-Trans V renders blues a little deeper, so expect a slightly different look.');
  if (r.designedFor >= 4 && cam.generation === 3)
    tweaks.push('Made on X-Trans IV. Colors on X-Trans III come out very close, but not identical.');

  return { status: blockers.length ? 'no' : tweaks.length ? 'tweak' : 'ready', blockers, tweaks };
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
