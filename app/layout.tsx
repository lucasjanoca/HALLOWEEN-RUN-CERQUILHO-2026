import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const TITLE = 'Halloween Run Cerquilho 2026 — Uma experiência Plexo.VIVA';
const DESCRIPTION = 'Corrida noturna de 5 km e caminhada de 3 km transformadas em uma experiência digital viva, dia 24 de outubro de 2026, às 19h.';

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const requestHost = requestHeaders.get('host') ?? '';
  const isTrustedHost = requestHost === 'localhost:3001' || requestHost.endsWith('.chatgpt.site') || requestHost === 'halloweenrun.plexoplace.com.br';
  const host = isTrustedHost ? requestHost : 'halloweenrun.plexoplace.com.br';
  const protocol = host.startsWith('localhost') ? 'http' : 'https';
  return {
    metadataBase: new URL(`${protocol}://${host}`),
    title: TITLE,
    description: DESCRIPTION,
    applicationName: 'Plexo.VIVA — Halloween Run',
    manifest: '/manifest.webmanifest',
    appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'Halloween Run' },
    icons: { icon: '/favicon.png' },
    openGraph: { title: TITLE, description: DESCRIPTION, images: [{ url: '/og.png', width: 1200, height: 630 }], type: 'website', locale: 'pt_BR' },
    twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/og.png'] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body>
    </html>
  );
}
