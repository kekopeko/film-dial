import { ViewTransition } from 'react';

/** Slides a page left when going deeper and right when going back. Put it in each page, not the layout. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const map = { 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'none' };
  return (
    <ViewTransition enter={map} exit={map} default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
