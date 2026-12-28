import type { Metadata, Viewport } from 'next';
import { DM_Sans, Geist_Mono, Newsreader } from 'next/font/google';
import { UrgentHelpDialog } from '@/src/components/ui/urgent-help';
import './globals.css';

const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
});

const newsreader = Newsreader({
  variable: '--font-display-serif',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://catsafe.robertluo.dev'),
  title: 'Cat Scout - Is Your Plant Safe for Cats?',
  description:
    'Search any houseplant to instantly check if it is safe for your cat. Check plant names, sources and alternatives.',
  icons: {
    icon: ['/favicon.ico', '/icon-192.png', '/icon-512.png'],
    apple: '/apple-icon.png',
    shortcut: '/favicon.ico',
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Cat Scout - Is Your Plant Safe for Cats?',
    description:
      'Search any houseplant to instantly check if it is safe for your cat. Check plant names, sources and alternatives.',
    url: 'https://catsafe.robertluo.dev/',
    siteName: 'Cat Scout',
    type: 'website',
    images: [
      {
        url: '/cat-scout-preview.jpg',
        width: 1200,
        height: 630,
        alt: 'Cat Scout',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cat Scout - Is Your Plant Safe for Cats?',
    description:
      'Search any houseplant to instantly check if it is safe for your cat. Check plant names, sources and alternatives.',
    images: ['/cat-scout-preview.jpg'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-content',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${dmSans.variable} ${newsreader.variable} ${geistMono.variable} antialiased`}>
        <UrgentHelpDialog />
        {children}
      </body>
    </html>
  );
}
