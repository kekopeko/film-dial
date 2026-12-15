import Link from 'next/link';
import { Browser } from '@/components/Browser';

export default function Home() {
  return (
    <>
      <Browser />
      <footer className="site-footer">
        <p>
          Free, no account, no subscription. Recipes come from photographers who share them openly.{' '}
          <Link href="/about">About Film Dial</Link>
        </p>
      </footer>
    </>
  );
}
