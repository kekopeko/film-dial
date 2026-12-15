import type { Metadata } from 'next';
import Link from 'next/link';
import { PageTransition } from '@/components/PageTransition';

export const metadata: Metadata = { title: 'About' };

export default function About() {
  return (
    <PageTransition>
    <main className="prose">
      <Link href="/" className="back" transitionTypes={['nav-back']}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        All recipes
      </Link>
      <h1>About Film Dial</h1>
      <p>
        Film Dial is a free library of film simulation recipes for Fujifilm X cameras. Pick your camera once and
        you only see recipes it can actually shoot, with a checklist for dialing each one in.
      </p>
      <p>
        Every feature is free: search, filters and favorites. There are no accounts and no ads. Favorites and your
        camera choice stay on your phone.
      </p>
      <h2>Where the recipes come from</h2>
      <p>
        The first 204 recipes come from{' '}
        <a href="https://github.com/matthieurobin/open-fuji-recipes" rel="noopener">Open Fuji Recipes</a>, a
        community collection published under the Apache 2.0 license. Each recipe credits the photographer who made it.
      </p>
      <h2>Add a recipe or fix one</h2>
      <p>
        Film Dial is open source. Recipes live as plain data in the{' '}
        <a href="https://github.com/kekopeko/film-dial" rel="noopener">GitHub repository</a>. Open an issue or a pull
        request to add a recipe, correct a value, or tell us what your camera&rsquo;s menu can and can&rsquo;t set.
      </p>
      <h2>Install it</h2>
      <p>
        On iPhone, open Film Dial in Safari, tap Share, then Add to Home Screen. On Android, open the Chrome menu and
        tap Install app. It works offline once installed.
      </p>
      <p className="fine">Not affiliated with or endorsed by FUJIFILM Corporation. Film simulation names are trademarks of their owners.</p>
    </main>
    </PageTransition>
  );
}
