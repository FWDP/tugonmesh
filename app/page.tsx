import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  CloudRain,
  Network,
  Navigation,
  Play,
  RadioTower,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import { Prototype, PublicFooter, PublicNav } from '@/components/brand';
import { AboutContent } from './about/content';

const capabilities = [
  {
    icon: Camera,
    title: 'Ground intelligence',
    text: 'Review environmental alerts from existing camera networks with human verification and low-bandwidth edge processing.',
  },
  {
    icon: Navigation,
    title: 'Aerial intelligence',
    text: 'Request operator-approved aerial assessments and review observations alongside incident records.',
  },
  {
    icon: CloudRain,
    title: 'IoT & environmental sensing',
    text: 'Combine rainfall, water level, and weather signals to surface changing conditions.',
  },
  {
    icon: Network,
    title: 'Multi-LGU coordination',
    text: 'Share incident details across local government scopes, assign responders, and publish verified advisories.',
  },
];

export default function Home() {
  return (
    <>
      <PublicNav />
      <main>
        <section className="hero">
          <div className="hero-grid public-wrap">
            <div className="hero-copy">
              <Prototype />
              <h1>
                Building the intelligence layer for{' '}
                <em>resilient communities.</em>
              </h1>
              <p>
                The AI-powered intelligence layer connecting ground, air, and
                communities. Coordinate public safety and disaster response
                across the systems you already use.
              </p>
              <div className="hero-actions">
                <Link className="button primary" href="/demo">
                  Launch Interactive Demo <ArrowRight size={18} />
                </Link>
                <Link className="button hero-secondary" href="/demo?guide=1">
                  <Play size={16} /> Explore Guided Scenario
                </Link>
              </div>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="scan-corner top-left" />
              <div className="scan-corner bottom-right" />
              <svg viewBox="0 0 520 360" className="hero-network">
                <path
                  d="M92 235 252 165 398 100M252 165l136 127"
                  fill="none"
                  stroke="#75ead8"
                  strokeWidth="1.5"
                  strokeDasharray="4 6"
                />
                {[
                  [92, 235],
                  [398, 100],
                  [388, 292],
                ].map(([x, y]) => (
                  <g key={x}>
                    <circle
                      cx={x}
                      cy={y}
                      r="13"
                      fill="#0b1929"
                      stroke="#75ead8"
                    />
                    <circle cx={x} cy={y} r="4" fill="#75ead8" />
                  </g>
                ))}
                <circle
                  cx="252"
                  cy="165"
                  r="32"
                  fill="#36d9ba"
                  fillOpacity=".16"
                  stroke="#36d9ba"
                  strokeOpacity=".4"
                />
                <path d="m252 146 17 10v19l-17 10-17-10v-19z" fill="#36d9ba" />
                <path
                  d="m252 153 10 6v12l-10 6-10-6v-12zm0 0v24m-10-18 20 12m0-12-20 12"
                  stroke="#0b1929"
                  fill="none"
                />
              </svg>
              <span className="visual-label label-air">
                <Navigation size={13} /> Aerial assessment
              </span>
              <span className="visual-label label-edge">
                <Camera size={13} /> Edge detection
              </span>
              <span className="visual-label label-sensor">
                <RadioTower size={13} /> Sensor network
              </span>
              <div className="visual-caption">
                <span>Laguna, Philippines</span>
                <span>Illustrative operating area</span>
              </div>
            </div>
          </div>
        </section>
        <div className="ecosystem-strip">
          <div className="public-wrap">
            <span>
              <ShieldCheck size={18} /> Privacy-first workflows
            </span>
            <span>
              <Workflow size={18} /> Hardware-agnostic architecture
            </span>
            <a href="https://www.fwdp.org" target="_blank" rel="noreferrer">
              Supported by the FWDP builder ecosystem <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
        <section id="platform" className="public-wrap public-section">
          <div className="section-intro">
            <p className="eyebrow">
              Connected intelligence. Coordinated response.
            </p>
            <h2>From detection to coordinated response</h2>
            <p>
              TugonMesh brings signals, people, and decisions into a shared
              workflow that complements existing command centers.
            </p>
          </div>
          <div className="cap-grid">
            {capabilities.map(({ icon: Icon, title, text }) => (
              <article className="cap-card" key={title}>
                <div className="cap-icon">
                  <Icon size={21} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className="architecture">
            <span>
              <RadioTower size={17} /> Existing infrastructure
            </span>
            <ArrowRight size={18} />
            <span>
              <Workflow size={17} /> Verify and coordinate in TugonMesh
            </span>
            <ArrowRight size={18} />
            <span>
              <Network size={17} /> LGUs, responders and citizens
            </span>
          </div>
        </section>
        <AboutContent />
      </main>
      <PublicFooter />
    </>
  );
}
