'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FILMS } from '@/data/films';
import { checkCompat } from '@/lib/compat';
import { settingRows, shootingTips } from '@/lib/format';
import type { Recipe } from '@/lib/types';
import { CameraButton } from './CameraPicker';
import { usePrefs } from './Prefs';
import { StarButton } from './StarButton';

export function RecipeDetail({ recipe: r }: { recipe: Recipe }) {
  const { camera } = usePrefs();
  const film = FILMS[r.film];
  const compat = checkCompat(r, camera);
  const rows = settingRows(r, camera);
  const tips = shootingTips(r, camera);
  const [done, setDone] = useState<Set<string>>(new Set());

  useEffect(() => setDone(new Set()), [camera.id, r.slug]);

  const toggle = (key: string) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const allDone = done.size === rows.length;

  return (
    <main className="detail">
      <div className="detail-top">
        <Link href="/" className="back">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          All recipes
        </Link>
        <CameraButton />
      </div>

      <header className="box" style={{ ['--film' as string]: film.color }}>
        <div className="box-flap" aria-hidden="true" />
        <div className="box-body">
          <p className="box-film">{film.name}</p>
          <h1 className="box-name">{r.name}</h1>
          <p className="box-credit">Recipe by {r.creator}</p>
        </div>
        <StarButton slug={r.slug} name={r.name} large />
      </header>

      <section className={`verdict verdict-${compat.status}`} aria-live="polite">
        {compat.status === 'ready' && <p><strong>Works on your {camera.name} as written.</strong></p>}
        {compat.status === 'tweak' && (
          <>
            <p><strong>Works on your {camera.name} with a small tweak.</strong></p>
            <ul>{compat.tweaks.map((t) => <li key={t}>{t}</li>)}</ul>
          </>
        )}
        {compat.status === 'no' && (
          <>
            <p><strong>Your {camera.name} can&rsquo;t shoot this one.</strong></p>
            <ul>{compat.blockers.map((t) => <li key={t}>{t}</li>)}</ul>
          </>
        )}
      </section>

      <section className="dial" aria-labelledby="dial-title">
        <div className="dial-head">
          <h2 id="dial-title">Dial it in</h2>
          <p className="dial-progress">
            {allDone ? 'All set. Go shoot.' : `${done.size} of ${rows.length} set`}
          </p>
        </div>
        <p className="dial-hint">Tap each setting once it&rsquo;s on the camera.</p>
        <div className="progress" aria-hidden="true">
          <span style={{ width: `${(done.size / rows.length) * 100}%`, background: film.color }} />
        </div>
        <ol className="settings">
          {rows.map((row) => (
            <li key={row.key}>
              <button
                className="setting"
                aria-pressed={done.has(row.key)}
                onClick={() => toggle(row.key)}
              >
                <span className="setting-check" aria-hidden="true">
                  <svg viewBox="0 0 16 16" width="14" height="14">
                    <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="setting-label">{row.label}</span>
                <span className="setting-value">{row.value}</span>
              </button>
            </li>
          ))}
        </ol>
        {done.size > 0 && (
          <button className="text-button" onClick={() => setDone(new Set())}>Start over</button>
        )}
      </section>

      {tips.length > 0 && (
        <section className="tips">
          <h2>Before you shoot</h2>
          <ul>{tips.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
      )}

      <footer className="credit">
        <p>
          Settings by {r.creator}, from the community-built{' '}
          <a href="https://github.com/matthieurobin/open-fuji-recipes" rel="noopener">Open Fuji Recipes</a> collection.
          Made on X-Trans {r.designedFor === 3 ? 'III' : r.designedFor === 4 ? 'IV' : 'V'}.
        </p>
        <p>
          Spotted a wrong value? <a href="https://github.com/kekopeko/film-dial/issues/new" rel="noopener">Report it on GitHub</a>.
        </p>
      </footer>
    </main>
  );
}
