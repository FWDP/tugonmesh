import { Suspense } from 'react';
import { CommandCenter } from '@/components/command-center';

export const metadata = { title: 'Command Center' };
export default function Demo() {
  return (
    <Suspense
      fallback={
        <main className="loading">Loading TugonMesh command center…</main>
      }
    >
      <CommandCenter />
    </Suspense>
  );
}
