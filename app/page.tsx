import Link from 'next/link';
import { Browser } from '@/components/Browser';
import { CameraButton } from '@/components/CameraPicker';

export default function Home() {
  return (
    <>
      <header className="masthead">
        <Link href="/" className="wordmark" aria-label="Film Dial home">
          Film Dial
        </Link>
        <CameraButton />
      </header>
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
