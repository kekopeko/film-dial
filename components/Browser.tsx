'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import recipesJson from '@/data/recipes.json';
import { FILM_FAMILIES, FILMS } from '@/data/films';
import { checkCompat, type Compat } from '@/lib/compat';
import { dynamicRange, grain, whiteBalance } from '@/lib/format';
import type { Recipe } from '@/lib/types';
import { usePrefs } from './Prefs';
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

  const checked = useMemo(
    () => RECIPES.map((r) => ({ r, c: checkCompat(r, camera) })),
    [camera],
  );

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
    <main className="browser">
      <section className="intro" aria-live="polite">
        <p className="intro-count">
          <strong>{ready ? totalShootable : ' '}</strong>
          <span> recipes work on the {camera.name}</span>
        </p>
      </section>

      <div className="filters">
        <label className="search">
          <span className="visually-hidden">Search recipes</span>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M15.5 15.5L20 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            placeholder="Kodak Portra, Tri-X, a name…"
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
            Favorites{favorites.size ? ` (${favorites.size})` : ''}
          </button>
        </div>

        <div className="chips" role="group" aria-label="Film simulation">
          {fams.map((f) => (
            <button
              key={f.id}
              className="chip"
              aria-pressed={family === f.id}
              onClick={() => setFamily((cur) => (cur === f.id ? null : f.id))}
            >
              <span className="chip-swatch" style={{ background: f.color }} aria-hidden="true" />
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
            <p>No recipes match these filters on the {camera.name}. Clear the search or pick another film simulation.</p>
          )}
        </div>
      )}

      <ul className="recipe-list">
        {shootable.map(({ r, c }) => (
          <RecipeRow key={r.slug} r={r} c={c} />
        ))}
      </ul>

      {blocked.length > 0 && (
        <div className="blocked">
          <button className="text-button" onClick={() => setShowBlocked((v) => !v)} aria-expanded={showBlocked}>
            {showBlocked ? 'Hide' : 'Show'} {blocked.length} recipes the {camera.name} can&rsquo;t shoot
          </button>
          {showBlocked && (
            <ul className="recipe-list recipe-list-blocked">
              {blocked.map(({ r, c }) => (
                <RecipeRow key={r.slug} r={r} c={c} />
              ))}
            </ul>
          )}
        </div>
      )}
    </main>
  );
}

function RecipeRow({ r, c }: { r: Recipe; c: Compat }) {
  const film = FILMS[r.film];
  return (
    <li className={`recipe-row status-${c.status}`}>
      <Link href={`/recipe/${r.slug}`} className="recipe-link">
        <span className="flap" style={{ background: film.color }} aria-hidden="true" />
        <span className="recipe-main">
          <span className="recipe-name">{r.name}</span>
          <span className="recipe-meta">
            {film.name} <span className="sep">/</span> {r.creator}
          </span>
          <span className="recipe-quick">
            {dynamicRange(r.dynamicRange)}, {whiteBalance(r.whiteBalance)}, Grain {grain(r).toLowerCase()}
          </span>
          {c.status === 'tweak' && <span className="badge badge-tweak">Needs a small tweak</span>}
          {c.status === 'no' && <span className="badge badge-no">{c.blockers[0]}</span>}
        </span>
      </Link>
      <StarButton slug={r.slug} name={r.name} />
    </li>
  );
}
