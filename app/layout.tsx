import type { Metadata, Viewport } from 'next';
import { Rubik } from 'next/font/google';
import './globals.css';

/* Gyep stílus (Ádám, 2026-12-14): egy betűcsalád, a Rubik */
const display = Rubik({ subsets: ['latin', 'latin-ext'], weight: ['500', '700', '800'], variable: '--f-d' });
const body = Rubik({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '700'], variable: '--f-b' });

export const metadata: Metadata = {
  title: 'Kapufa',
  description: 'Foci kvíz a haverokkal: Ki vagyok?, TOP 10, 3 játékos 1 klub.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Kapufa', statusBarStyle: 'black-translucent' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/icon-180.png' },
};

export const viewport: Viewport = { themeColor: '#1E9B57', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
