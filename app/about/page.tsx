import { PublicFooter, PublicNav } from '@/components/brand';
import { AboutContent } from './content';
export const metadata = { title: 'About' };
export default function About() {
  return (
    <>
      <PublicNav />
      <main>
        <AboutContent />
      </main>
      <PublicFooter />
    </>
  );
}
