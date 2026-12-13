import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Geist, Marcellus } from 'next/font/google';
import './globals.css';

const geist = Geist({ variable: '--font-geist-sans', subsets: ['latin', 'cyrillic'] });
const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['300', '400', '500'],
  style: ['normal', 'italic'],
});
const marcellus = Marcellus({ variable: '--font-marcellus', subsets: ['latin', 'latin-ext'], weight: '400' });

export const metadata: Metadata = {
  title: "Casting · Basarab's Dance",
  description: "Înscrie-te la castingul Basarab's Dance.",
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
      <body className={`${geist.variable} ${cormorant.variable} ${marcellus.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
