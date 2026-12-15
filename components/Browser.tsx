'use client';

import Link from 'next/link';
import { useMemo, useState, ViewTransition } from 'react';
import recipesJson from '@/data/recipes.json';
import { FILM_CODES, FILM_FAMILIES, FILMS, inkOn } from '@/data/films';
import { SCENES } from '@/data/scenes';
import { checkCompat, type Compat } from '@/lib/compat';
import { dynamicRange, grain, whiteBalance } from '@/lib/format';
import type { Recipe } from '@/lib/types';
import { CameraButton } from './CameraPicker';
import { usePrefs } from './Prefs';
import { Preview } from './Preview';
import { StarButton } from './StarButton';

const RECIPES = recipesJson as Recipe[];

type Tone = 'all' | 'color' | 'bw';

export function Browser() {
  const { camera, favorites, ready } = usePrefs();
  const [query, setQuery] = useState('');
  const [tone, setTone] = useState<Tone>('all');
  const [family, setFamily] = useState<string | null>(null);
  const [favOnly, setFavOnly] = useState(false);
  const [showBlocked, setShowBlocked] = useState(false);

  const checked = useMemo(() => RECIPES.map((r) => ({ r, c: checkCompat(r, camera) })), [camera]);

  const fams = useMemo(() => {
    const usable = new Set(checked.filter((x) => x.c.status !== 'no').map((x) => x.r.film));
    return FILM_FAMILIES.filter((f) => f.members.some((m) => usable.has(m)));
  }, [checked]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const members = family ? FILM_FAMILIES.find((f) => f.id === family)?.members ?? [] : null;
    return checked.filter(({ r }) => {
      if (tone !== 'all' && r.type !== tone) return false;
      if (members && !members.includes(r.film)) return false;
      if (favOnly && !favorites.has(r.slug)) return false;
      if (q && !`${r.name} ${r.creator} ${FILMS[r.film].name}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [checked, query, tone, family, favOnly, favorites]);

  const shootable = filtered.filter((x) => x.c.status !== 'no');
  const blocked = filtered.filter((x) => x.c.status === 'no');
  const totalShootable = checked.filter((x) => x.c.status !== 'no').length;

  return (
    <>
      <header className="lid">
        <Link href="/" className="wordmark">Film Dial</Link>
        <div className="spec-band">
          <CameraButton />
          <p className="spec-count" aria-live="polite">
            <strong>{ready ? totalShootable : '   '}</strong>
            <span>recipes it can shoot</span>
          </p>
        </div>
      </header>

      <main className="browser">
        <div className="filters">
          <label className="search">
            <span className="visually-hidden">Search recipes</span>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M15.5 15.5L20.5 20.5" stroke="currentColor" strokeWidth="2" />
            </svg>
            <input
              type="search"
              placeholder="Search Portra, Tri-X, a photographer"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              enterKeyHint="search"
              autoCapitalize="none"
              autoCorrect="off"
            />
          </label>

          <div className="filter-row">
            <div className="segmented" role="group" aria-label="Color or black and white">
              {(['all', 'color', 'bw'] as Tone[]).map((t) => (
                <button key={t} aria-pressed={tone === t} onClick={() => setTone(t)}>
                  {t === 'all' ? 'All' : t === 'color' ? 'Color' : 'B&W'}
                </button>
              ))}
            </div>
            <button className="toggle" aria-pressed={favOnly} onClick={() => setFavOnly((v) => !v)}>
              Favorites{favorites.size ? ` ${favorites.size}` : ''}
            </button>
          </div>

          <div className="tabs" role="group" aria-label="Film simulation">
            {fams.map((f) => (
              <button
                key={f.id}
                className="tab"
                aria-pressed={family === f.id}
                style={{ ['--film' as string]: f.color, ['--film-ink' as string]: inkOn(f.color) }}
                onClick={() => setFamily((cur) => (cur === f.id ? null : f.id))}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>

        {shootable.length === 0 && (
          <div className="empty">
            {favOnly && favorites.size === 0 ? (
              <p>No favorites yet. Tap the star on a recipe to keep it here.</p>
            ) : (
              <p>Nothing matches on the {camera.name}. Clear the search or pick another film simulation.</p>
            )}
          </div>
        )}

        <ul className="shelf">
          {shootable.map(({ r, c }) => (
            <BoxRow key={r.slug} r={r} c={c} />
          ))}
        </ul>

        {blocked.length > 0 && (
          <div className="blocked">
            <button className="text-button" onClick={() => setShowBlocked((v) => !v)} aria-expanded={showBlocked}>
              {showBlocked ? 'Hide' : 'Show'} {blocked.length} recipes the {camera.name} can&rsquo;t shoot
            </button>
            {showBlocked && (
              <ul className="shelf shelf-blocked">
                {blocked.map(({ r, c }) => (
                  <BoxRow key={r.slug} r={r} c={c} />
                ))}
              </ul>
            )}
          </div>
        )}
      </main>
    </>
  );
}

function BoxRow({ r, c }: { r: Recipe; c: Compat }) {
  const film = FILMS[r.film];
  return (
    <li className={`box-row status-${c.status}`} style={{ ['--film' as string]: film.color, ['--film-ink' as string]: inkOn(film.color) }}>
      <ViewTransition name={`box-${r.slug}`} share="morph" default="none">
        <div className="box-face">
          <span className="box-code" aria-hidden="true">{FILM_CODES[r.film]}</span>
          <StarButton slug={r.slug} name={r.name} className="star star-face" />
        </div>
      </ViewTransition>
      <Link href={`/recipe/${r.slug}`} className="box-side" transitionTypes={['nav-forward']}>
        <span className="box-row-name">{r.name}</span>
        <span className="box-row-by">{film.name}, by {r.creator}</span>
        <span className="box-row-spec">
          {dynamicRange(r.dynamicRange)} / {whiteBalance(r.whiteBalance)} / Grain {grain(r).toLowerCase()}
        </span>
        {c.status === 'tweak' && <span className="note note-tweak">Needs a small tweak</span>}
        {c.status === 'no' && <span className="note note-no">{c.blockers[0]}</span>}
      </Link>
      <Link href={`/recipe/${r.slug}`} className="mount" tabIndex={-1} aria-hidden="true" transitionTypes={['nav-forward']}>
        <Preview recipe={r} scene={SCENES[0]} width={180} className="mount-img" label="" />
      </Link>
    </li>
  );
}
