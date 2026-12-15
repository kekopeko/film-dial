/**
 * Base images the preview simulator applies recipes to. Photos must be straight-out-of-camera
 * Provia JPEGs with neutral settings (all tones 0, DR100, Auto WB, grain off).
 * `src: null` is the generated color test strip.
 */
export type Scene = { id: string; name: string; src: string | null; credit?: string };

export const SCENES: Scene[] = [{ id: 'strip', name: 'Test strip', src: null }];
