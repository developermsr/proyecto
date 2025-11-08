import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    default: 'Gestión Pro - Sistema de Inventarios',
    template: '%s | Gestión Pro'
  },
  description: 'Sistema moderno de gestión de inventarios con control de roles y permisos',
  keywords: ['inventario', 'gestión', 'payload cms', 'next.js', 'typescript'],
  authors: [{ name: 'Gestión Pro Team' }],
  viewport: 'width=device-width, initial-scale=1',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#3b82f6' },
    { media: '(prefers-color-scheme: dark)', color: '#1e40af' },
  ],
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    url: 'http://localhost:3006',
    title: 'Gestión Pro - Sistema de Inventarios',
    description: 'Sistema moderno de gestión de inventarios con control de roles y permisos',
    siteName: 'Gestión Pro',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Gestión Pro - Sistema de Inventarios',
    description: 'Sistema moderno de gestión de inventarios con control de roles y permisos',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={inter.variable}>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      <body className={`${inter.className} antialiased`}>
        <div id="root">
          {children}
        </div>
      </body>
    </html>
  );
}