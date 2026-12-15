'use client';

import { usePrefs } from './Prefs';

export function StarButton({ slug, name, large }: { slug: string; name: string; large?: boolean }) {
  const { favorites, toggleFavorite } = usePrefs();
  const on = favorites.has(slug);
  return (
    <button
      className={large ? 'star star-large' : 'star'}
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(slug);
      }}
    >
      <svg viewBox="0 0 24 24" width={large ? 26 : 22} height={large ? 26 : 22} aria-hidden="true">
        <path
          d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"
          fill={on ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
