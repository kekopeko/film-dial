import Link from 'next/link';
import { Browser } from '@/components/Browser';
import { PageTransition } from '@/components/PageTransition';

export default function Home() {
  return (
    <PageTransition>
      <Browser />
      <footer className="site-footer">
        <p>
          Free, no account, no subscription. Recipes come from photographers who share them openly.{' '}
          <Link href="/about" transitionTypes={['nav-forward']}>About Film Dial</Link>
        </p>
      </footer>
    </PageTransition>
  );
}
