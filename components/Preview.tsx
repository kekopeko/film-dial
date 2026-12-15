'use client';

import { useEffect, useRef, useState } from 'react';
import type { Scene } from '@/data/scenes';
import { simulate, testStrip } from '@/lib/simulate';
import type { Recipe } from '@/lib/types';

const sources = new Map<string, Promise<ImageData>>();

/** Loads a scene at a given width once and shares it between every preview on the page. */
function loadScene(scene: Scene, width: number): Promise<ImageData> {
  const key = `${scene.id}@${width}`;
  let p = sources.get(key);
  if (!p) {
    p = new Promise<ImageData>((resolve, reject) => {
      if (!scene.src) {
        resolve(testStrip(width, Math.round(width * (2 / 3))));
        return;
      }
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        const h = Math.round((img.naturalHeight / img.naturalWidth) * width);
        const c = document.createElement('canvas');
        c.width = width;
        c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(img, 0, 0, width, h);
        resolve(ctx.getImageData(0, 0, width, h));
      };
      img.onerror = reject;
      img.src = scene.src;
    });
    sources.set(key, p);
  }
  return p;
}

type Props = {
  recipe: Recipe;
  scene: Scene;
  width: number;
  /** Show the untouched image while true */
  original?: boolean;
  /** Render the untouched image too, so `original` can crossfade to it */
  compare?: boolean;
  className?: string;
  label: string;
};

export function Preview({ recipe, scene, width, original = false, compare = false, className, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const [frames, setFrames] = useState<{ src: ImageData; out: ImageData } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    loadScene(scene, width)
      .then((src) => {
        if (!cancelled) setFrames({ src, out: simulate(src, recipe) });
      })
      .catch(() => {
        /* leave the empty frame; the label still describes it */
      });
    return () => {
      cancelled = true;
    };
  }, [visible, scene, width, recipe]);

  const origRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!frames) return;
    const paint = (c: HTMLCanvasElement | null, img: ImageData) => {
      if (!c) return;
      c.width = img.width;
      c.height = img.height;
      c.getContext('2d')!.putImageData(img, 0, 0);
    };
    paint(ref.current, frames.out);
    if (compare) paint(origRef.current, frames.src);
  }, [frames, compare]);

  const h = Math.round(width * (2 / 3));
  // The original sits underneath; the simulated look fades over it, so comparing is a crossfade.
  return (
    <span className={`preview ${frames ? 'is-ready' : ''} ${original ? 'show-original' : ''} ${className ?? ''}`} role="img" aria-label={label}>
      {compare && <canvas ref={origRef} className="preview-orig" width={width} height={h} aria-hidden="true" />}
      <canvas ref={ref} className="preview-sim" width={width} height={h} aria-hidden="true" />
    </span>
  );
}
