import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import type { Metadata } from 'next';
import { DemoProvider } from '@/components/state';
import './globals.css';
import './operations.css';
import 'maplibre-gl/dist/maplibre-gl.css';

export const metadata: Metadata = {
  title: {
    default: 'TugonMesh — One platform. Safer, smarter communities.',
    template: '%s | TugonMesh',
  },
  description:
    'An interactive prototype for coordinated disaster response in Philippine communities.',
  robots: { index: false, follow: false },
  icons: '/branding/icon.png',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <DemoProvider>{children}</DemoProvider>
      </body>
    </html>
  );
}
