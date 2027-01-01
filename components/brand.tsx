import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export function Brand({ dark = false }) {
  return (
    <Link
      className="brand"
      href="/"
      aria-label="TugonMesh home"
      style={dark ? { filter: 'url(#tugon-dark)' } : undefined}
    >
      <Image
        className="wordmark"
        src="/branding/logo.png"
        alt=""
        width={180}
        height={60}
        unoptimized
      />
      <Image
        className="monogram"
        src="/branding/icon.png"
        alt=""
        width={38}
        height={38}
        unoptimized
      />
    </Link>
  );
}
export function Prototype() {
  return (
    <span className="prototype">
      <i /> Interactive Prototype — Simulated Data
    </span>
  );
}
export function PublicNav() {
  return (
    <header className="public-nav">
      <div className="public-wrap nav-inner">
        <Brand dark />
        <nav aria-label="Main navigation">
          <Link href="/#platform">Platform</Link>
          <Link href="/about">About</Link>
          <Link href="/citizen">Citizen Portal</Link>
        </nav>
        <Link className="button primary nav-cta" href="/demo">
          Launch Demo <ArrowUpRight size={16} />
        </Link>
      </div>
    </header>
  );
}
export function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="public-wrap">
        <Brand dark />
        <a href="https://www.fwdp.org" target="_blank" rel="noreferrer">
          Powered by FWDP. <ArrowUpRight size={14} />
        </a>
        <Prototype />
      </div>
    </footer>
  );
}

// Map the original navy, teal and orange artwork to its dark-surface palette.
// The first matrix isolates teal and orange, the second preserves source alpha.
export function DarkBrandFilter() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      style={{ position: 'absolute' }}
    >
      <defs>
        <filter id="tugon-dark" colorInterpolationFilters="sRGB">
          <feColorMatrix
            values="
            1.2 0 0 0 -.1
            -2 6 0 0 -1.2
            0 0 0 0 0
            0 0 0 1 0"
          />
          <feColorMatrix
            values="
            .06 -.86 0 0 .94
            -.47 -.22 0 0 .94
            -.91 -.25 0 0 .94
            0 0 0 1 0"
          />
        </filter>
      </defs>
    </svg>
  );
}
