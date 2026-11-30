import type { Metadata } from 'next';
import { DemoProvider } from '@/components/state';
import './globals.css';
import './operations.css';
import 'maplibre-gl/dist/maplibre-gl.css';

export const metadata: Metadata = {
  title: {
    default: 'TugonMesh — Connected intelligence. Coordinated response.',
    template: '%s | TugonMesh',
  },
  description:
    'An interactive prototype for coordinated disaster response in Philippine communities.',
  robots: { index: false, follow: false },
  icons: '/mesh.svg',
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
