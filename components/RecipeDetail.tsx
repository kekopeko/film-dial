'use client';

import Link from 'next/link';
import { useEffect, useState, ViewTransition } from 'react';
import { FILM_CODES, FILMS, inkOn } from '@/data/films';
import { SCENES } from '@/data/scenes';
import { checkCompat } from '@/lib/compat';
import { settingRows, shootingTips } from '@/lib/format';
import type { Recipe } from '@/lib/types';
import { CameraButton } from './CameraPicker';
import { usePrefs } from './Prefs';
import { Preview } from './Preview';
import { StarButton } from './StarButton';

const GEN = ['', 'I', 'II', 'III', 'IV', 'V'];

export function RecipeDetail({ recipe: r }: { recipe: Recipe }) {
  const { camera } = usePrefs();
  const film = FILMS[r.film];
  const compat = checkCompat(r, camera);
  const rows = settingRows(r, camera);
  const tips = shootingTips(r, camera);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [sceneId, setSceneId] = useState(SCENES[0].id);
  const [original, setOriginal] = useState(false);
  const scene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];

  useEffect(() => setDone(new Set()), [camera.id, r.slug]);

  const toggle = (key: string) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const allDone = done.size === rows.length;
  const style = { ['--film' as string]: film.color, ['--film-ink' as string]: inkOn(film.color) };

  return (
    <main className="detail" style={style}>
      <nav className="detail-top">
        <Link href="/" className="back" transitionTypes={['nav-back']}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
          </svg>
          All recipes
        </Link>
        <CameraButton />
      </nav>

      {/* Front panel */}
      <ViewTransition name={`box-${r.slug}`} share="morph" default="none">
      <header className="front">
        <div className="front-top">
          <span className="front-code" aria-hidden="true">{FILM_CODES[r.film]}</span>
          <span className="front-film">{film.name}</span>
          <StarButton slug={r.slug} name={r.name} className="star star-front" />
        </div>
        <h1 className="front-name">{r.name}</h1>
        <p className="front-by">by {r.creator}</p>
        <div className={`verdict verdict-${compat.status}`}>
          <p className="verdict-head">
            {compat.status === 'ready' && <>Works on the {camera.name} as written</>}
            {compat.status === 'tweak' && <>Works on the {camera.name} with a small tweak</>}
            {compat.status === 'no' && <>The {camera.name} can&rsquo;t shoot this one</>}
          </p>
          {compat.status !== 'ready' && (
            <ul>{(compat.status === 'no' ? compat.blockers : compat.tweaks).map((t) => <li key={t}>{t}</li>)}</ul>
          )}
        </div>
      </header>
      </ViewTransition>

      {/* Preview panel */}
      <section className="panel look" aria-labelledby="look-title">
        <div className="panel-head">
          <h2 id="look-title">The look</h2>
          {SCENES.length > 1 && (
            <div className="scene-picker" role="group" aria-label="Preview scene">
              {SCENES.map((s) => (
                <button key={s.id} aria-pressed={s.id === scene.id} onClick={() => setSceneId(s.id)}>{s.name}</button>
              ))}
            </div>
          )}
        </div>
        <div className="slide">
          <Preview
            recipe={r}
            scene={scene}
            width={900}
            original={original}
            compare
            className="slide-img"
            label={`Simulated preview of ${r.name} on the ${scene.name.toLowerCase()}`}
          />
        </div>
        <div className="look-foot">
          <button
            className="compare"
            aria-pressed={original}
            onPointerDown={() => setOriginal(true)}
            onPointerUp={() => setOriginal(false)}
            onPointerLeave={() => setOriginal(false)}
            onPointerCancel={() => setOriginal(false)}
            onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && setOriginal(true)}
            onKeyUp={() => setOriginal(false)}
            onContextMenu={(e) => e.preventDefault()}
          >
            {original ? 'Showing the original' : 'Hold to see the original'}
          </button>
          <p className="look-note">
            Simulated in your browser, so it&rsquo;s close, not exact.
            {scene.src === null && ' Sample photos are coming.'}
          </p>
        </div>
      </section>

      {/* Side panel */}
      <section className="panel spec-panel" aria-labelledby="dial-title">
        <div className="panel-head">
          <h2 id="dial-title">Dial it in</h2>
          <p className="dial-progress">{allDone ? 'All set. Go shoot.' : `${done.size} of ${rows.length}`}</p>
        </div>
        <p className="dial-hint">Tick each setting once it&rsquo;s on the camera.</p>
        <ol className="settings">
          {rows.map((row) => (
            <li key={row.key}>
              <button className="setting" aria-pressed={done.has(row.key)} onClick={() => toggle(row.key)}>
                <span className="setting-check" aria-hidden="true">
                  <svg viewBox="0 0 16 16" width="14" height="14">
                    <path d="M3 8.5l3.2 3.2L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
                  </svg>
                </span>
                <span className="setting-label">{row.label}</span>
                <span className="setting-value">{row.value}</span>
              </button>
            </li>
          ))}
        </ol>
        {done.size > 0 && <button className="text-button" onClick={() => setDone(new Set())}>Start over</button>}
      </section>

      {/* Flap */}
      <section className="panel flap">
        {tips.length > 0 && (
          <>
            <h2>Before you shoot</h2>
            <ul className="tips">{tips.map((t) => <li key={t}>{t}</li>)}</ul>
          </>
        )}
        <p className="credit">
          Recipe by {r.creator}, made on X-Trans {GEN[r.designedFor]}. From the community collection{' '}
          <a href="https://github.com/matthieurobin/open-fuji-recipes" rel="noopener">Open Fuji Recipes</a>.{' '}
          Wrong value? <a href="https://github.com/kekopeko/film-dial/issues/new" rel="noopener">Report it on GitHub</a>.
        </p>
      </section>
    </main>
  );
}
