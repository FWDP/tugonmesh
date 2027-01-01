import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import type { Metadata } from 'next';
import { DemoProvider } from '@/components/state';
import './globals.css';
import './operations.css';
import 'maplibre-gl/dist/maplibre-gl.css';

import { DarkBrandFilter } from '@/components/brand';

const title = 'TugonMesh — One platform. Safer, smarter communities.';
const description =
  'An interactive prototype for coordinated disaster response in Philippine communities.';
const origin =
  process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : 'https://tugonmesh.fwdp.org';
const image = {
  url: `${origin}/branding/tugonmesh-social.png`,
  width: 1200,
  height: 630,
  type: 'image/png',
  alt: title,
};

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: {
    default: title,
    template: '%s | TugonMesh',
  },
  description,
  openGraph: {
    url: './',
    title,
    description,
    siteName: 'TugonMesh',
    type: 'website',
    images: [image],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [image],
  },
  robots: { index: false, follow: false },
  icons: '/branding/icon.png',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <DarkBrandFilter />
        <DemoProvider>{children}</DemoProvider>
      </body>
    </html>
  );
}
