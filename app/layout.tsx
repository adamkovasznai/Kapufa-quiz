import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Inter } from 'next/font/google';
import './globals.css';

const display = Barlow_Condensed({ subsets: ['latin', 'latin-ext'], weight: ['600', '700', '800'], variable: '--f-d' });
const body = Inter({ subsets: ['latin', 'latin-ext'], variable: '--f-b' });

export const metadata: Metadata = {
  title: 'Három halott kutya',
  description: 'Foci kvíz a haverokkal: Ki vagyok?, TOP 10, 3 játékos 1 klub.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Három halott kutya', statusBarStyle: 'black-translucent' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/icon-180.png' },
};

export const viewport: Viewport = { themeColor: '#0E1726', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
