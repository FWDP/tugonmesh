import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="TugonMesh home">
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
        <Brand />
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
        <Brand />
        <a href="https://www.fwdp.org" target="_blank" rel="noreferrer">
          Powered by FWDP. <ArrowUpRight size={14} />
        </a>
        <Prototype />
      </div>
    </footer>
  );
}
