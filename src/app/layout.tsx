import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { getSiteUrl } from '@/lib/supabase/env';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'AURELIA — Fine Dining & Seasonal Gastronomy',
    template: '%s | AURELIA Fine Dining',
  },
  description:
    'AURELIA is a contemporary fine dining restaurant celebrating seasonal European gastronomy, cellar-curated pairings, and quiet candlelit hospitality.',
  keywords: [
    'AURELIA',
    'fine dining',
    'tasting menu',
    'seasonal gastronomy',
    'luxury restaurant',
    'table reservations',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'AURELIA',
    title: 'AURELIA — Fine Dining & Seasonal Gastronomy',
    description:
      'An intimate fine dining sanctuary devoted to seasonal provenance, culinary precision, and warm hospitality.',
    images: [
      {
        url: '/images/hero-dining.jpg',
        width: 1600,
        height: 900,
        alt: 'AURELIA candlelit dining room at dusk',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AURELIA — Fine Dining',
    description:
      'Contemporary fine dining celebrating seasonal provenance and quiet candlelit hospitality.',
    images: ['/images/hero-dining.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: '#171717',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-cream font-sans text-charcoal antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-charcoal focus:px-4 focus:py-2.5 focus:text-xs focus:uppercase focus:tracking-widest focus:text-gold"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
