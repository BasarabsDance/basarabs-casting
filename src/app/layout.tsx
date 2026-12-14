import type { Metadata, Viewport } from 'next';
import './fonts.css';
import './globals.css';

/* Fonts are self-hosted from /public/fonts (see fonts.css): the build never depends on Google Fonts. */
const PRELOAD = [
  '/fonts/cormorant-normal-300-latin.woff2',
  '/fonts/geist-normal-100-900-latin.woff2',
  '/fonts/marcellus-normal-400-latin.woff2',
];

export const metadata: Metadata = {
  title: "Basarab's Dance",
  description: "Înscrieri · Basarab's Dance",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#060606',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ro">
      <head>
        {PRELOAD.map((href) => (
          <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
        ))}
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
