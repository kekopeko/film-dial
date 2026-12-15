import type { FilmId } from '@/lib/types';

/** Each film simulation gets a stripe color, like the end flap of a film box. */
export const FILMS: Record<FilmId, { name: string; color: string; bw?: boolean }> = {
  provia: { name: 'Provia', color: '#3d6fd0' },
  velvia: { name: 'Velvia', color: '#c4307b' },
  astia: { name: 'Astia', color: '#e597a6' },
  'classic-chrome': { name: 'Classic Chrome', color: '#6d8b8c' },
  'pro-neg-hi': { name: 'Pro Neg. Hi', color: '#c98250' },
  'pro-neg-std': { name: 'Pro Neg. Std', color: '#d8b48e' },
  'classic-neg': { name: 'Classic Neg.', color: '#a04a2e' },
  eterna: { name: 'Eterna', color: '#6f7b3d' },
  'eterna-bleach': { name: 'Eterna Bleach Bypass', color: '#8e9470' },
  'nostalgic-neg': { name: 'Nostalgic Neg.', color: '#d9a03a' },
  'reala-ace': { name: 'Reala Ace', color: '#2f9a86' },
  acros: { name: 'Acros', color: '#3a3d41', bw: true },
  'acros-ye': { name: 'Acros + Ye filter', color: '#3a3d41', bw: true },
  'acros-r': { name: 'Acros + R filter', color: '#3a3d41', bw: true },
  'acros-g': { name: 'Acros + G filter', color: '#3a3d41', bw: true },
  monochrome: { name: 'Monochrome', color: '#8a9097', bw: true },
  'monochrome-ye': { name: 'Monochrome + Ye filter', color: '#8a9097', bw: true },
  'monochrome-r': { name: 'Monochrome + R filter', color: '#8a9097', bw: true },
  'monochrome-g': { name: 'Monochrome + G filter', color: '#8a9097', bw: true },
  sepia: { name: 'Sepia', color: '#9b7a4d', bw: true },
};

/** Families used for the filter chips, so the four Acros variants count as one look. */
export const FILM_FAMILIES: { id: string; name: string; color: string; members: FilmId[] }[] = [
  { id: 'classic-chrome', name: 'Classic Chrome', color: FILMS['classic-chrome'].color, members: ['classic-chrome'] },
  { id: 'classic-neg', name: 'Classic Neg.', color: FILMS['classic-neg'].color, members: ['classic-neg'] },
  { id: 'pro-neg', name: 'Pro Neg.', color: FILMS['pro-neg-hi'].color, members: ['pro-neg-hi', 'pro-neg-std'] },
  { id: 'eterna', name: 'Eterna', color: FILMS.eterna.color, members: ['eterna', 'eterna-bleach'] },
  { id: 'velvia', name: 'Velvia', color: FILMS.velvia.color, members: ['velvia'] },
  { id: 'astia', name: 'Astia', color: FILMS.astia.color, members: ['astia'] },
  { id: 'provia', name: 'Provia', color: FILMS.provia.color, members: ['provia'] },
  { id: 'nostalgic-neg', name: 'Nostalgic Neg.', color: FILMS['nostalgic-neg'].color, members: ['nostalgic-neg'] },
  { id: 'reala-ace', name: 'Reala Ace', color: FILMS['reala-ace'].color, members: ['reala-ace'] },
  { id: 'acros', name: 'Acros', color: FILMS.acros.color, members: ['acros', 'acros-ye', 'acros-r', 'acros-g'] },
  { id: 'monochrome', name: 'Monochrome', color: FILMS.monochrome.color, members: ['monochrome', 'monochrome-ye', 'monochrome-r', 'monochrome-g'] },
  { id: 'sepia', name: 'Sepia', color: FILMS.sepia.color, members: ['sepia'] },
];
