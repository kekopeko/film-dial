'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cameraById, DEFAULT_CAMERA } from '@/data/cameras';
import type { Camera } from '@/lib/types';

type Prefs = {
  camera: Camera;
  setCamera: (id: string) => void;
  favorites: Set<string>;
  toggleFavorite: (slug: string) => void;
  ready: boolean;
};

const Ctx = createContext<Prefs | null>(null);

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: keep working in memory */
  }
}

export function PrefsProvider({ children }: { children: React.ReactNode }) {
  const [cameraId, setCameraId] = useState(DEFAULT_CAMERA);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCameraId(read('fd.camera', DEFAULT_CAMERA));
    setFavorites(new Set(read<string[]>('fd.favorites', [])));
    setReady(true);
  }, []);

  const setCamera = useCallback((id: string) => {
    setCameraId(id);
    write('fd.camera', id);
  }, []);

  const toggleFavorite = useCallback((slug: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      write('fd.favorites', [...next]);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ camera: cameraById(cameraId), setCamera, favorites, toggleFavorite, ready }),
    [cameraId, setCamera, favorites, toggleFavorite, ready],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePrefs() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePrefs must be used inside PrefsProvider');
  return v;
}
