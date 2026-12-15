import type { Metadata, Viewport } from 'next';
import { PrefsProvider } from '@/components/Prefs';
import { ServiceWorker } from '@/components/ServiceWorker';
import '@fontsource-variable/archivo/wdth.css';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Film Dial: free Fujifilm recipes', template: '%s · Film Dial' },
  description: 'Free film simulation recipes for Fujifilm X cameras, filtered to what your camera can actually shoot.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Film Dial', statusBarStyle: 'default' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#eceff2' },
    { media: '(prefers-color-scheme: dark)', color: '#121518' },
  ],
  colorScheme: 'light dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PrefsProvider>{children}</PrefsProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
