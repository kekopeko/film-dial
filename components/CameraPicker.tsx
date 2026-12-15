'use client';

import { useEffect, useRef } from 'react';
import { CAMERAS, GROUP_LABELS } from '@/data/cameras';
import type { Camera } from '@/lib/types';
import { usePrefs } from './Prefs';

const ORDER: Camera['group'][] = ['x-trans-4-early', 'x-trans-4', 'x-trans-5', 'x-trans-3'];

/** The camera choice, printed like the "for use in" panel on a film box. */
export function CameraButton({ className = 'stamp' }: { className?: string }) {
  const { camera } = usePrefs();
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className={className} onClick={() => ref.current?.showModal()} aria-haspopup="dialog" aria-label={`Camera: ${camera.name}. Change camera`}>
        <span className="stamp-for">For</span>
        <span className="stamp-name">{camera.name}</span>
        <svg className="stamp-caret" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
          <path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
        </svg>
      </button>
      <CameraSheet dialogRef={ref} />
    </>
  );
}

function CameraSheet({ dialogRef }: { dialogRef: React.RefObject<HTMLDialogElement | null> }) {
  const { camera, setCamera } = usePrefs();

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onClick = (e: MouseEvent) => {
      if (e.target === d) d.close();
    };
    d.addEventListener('click', onClick);
    return () => d.removeEventListener('click', onClick);
  }, [dialogRef]);

  return (
    <dialog ref={dialogRef} className="sheet" aria-labelledby="camera-sheet-title">
      <div className="sheet-inner">
        <div className="sheet-head">
          <h2 id="camera-sheet-title">Your camera</h2>
          <button className="text-button" onClick={() => dialogRef.current?.close()}>Done</button>
        </div>
        <p className="sheet-note">Recipes are checked against what this camera&rsquo;s menu can actually set.</p>
        {ORDER.map((g) => (
          <section key={g} className="camera-group">
            <h3>{GROUP_LABELS[g]}</h3>
            <div className="camera-grid">
              {CAMERAS.filter((c) => c.group === g).map((c) => (
                <button
                  key={c.id}
                  className="camera-option"
                  aria-pressed={c.id === camera.id}
                  onClick={() => {
                    setCamera(c.id);
                    dialogRef.current?.close();
                  }}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </dialog>
  );
}
