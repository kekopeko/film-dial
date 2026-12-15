'use client';

import { useState } from 'react';
import { usePrefs } from './Prefs';

export function StarButton({ slug, name, className = 'star' }: { slug: string; name: string; className?: string }) {
  const { favorites, toggleFavorite } = usePrefs();
  const on = favorites.has(slug);
  // Only pop when the person taps it, not when a saved recipe renders.
  const [popped, setPopped] = useState(false);
  return (
    <button
      className={`${className}${popped && on ? ' is-popped' : ''}`}
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setPopped(!on);
        toggleFavorite(slug);
      }}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path
          d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"
          fill={on ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="miter"
        />
      </svg>
    </button>
  );
}
