import Image from 'next/image';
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
    text: 'Compare rainfall, soil moisture, water level, and weather observations to identify conditions worth verifying.',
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
                A modular, AI-powered interoperability platform for disaster
                resilience and public safety. Coordinate ground, air, and
                community response across the systems you already use.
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
            <figure className="product-preview">
              <figcaption>
                <span>TugonMesh / Operations overview</span>
                <span>Laguna · simulated</span>
              </figcaption>
              <Link href="/demo" aria-label="Open the TugonMesh command center">
                <Image
                  src="/operations-preview.webp"
                  alt="TugonMesh operations workspace showing the Laguna map, verification queue and incident worklist"
                  width={1440}
                  height={900}
                  priority
                  unoptimized
                />
              </Link>
            </figure>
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
              workflow that complements existing command centers. Flood
              monitoring and response for Philippine LGUs is the first use case.
            </p>
          </div>
          <div className="platform-rows">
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
        <section id="roadmap" className="public-wrap public-section">
          <div className="section-intro">
            <p className="eyebrow">Proposed roadmap</p>
            <h2>From local response to institutional interoperability</h2>
            <p>
              The Laguna flood demo shows how agencies could share verified
              incident summaries while keeping their own systems. Future
              adoption would depend on each institution’s data access, operating
              procedures, and agreements.
            </p>
          </div>
          <div className="roadmap-rows">
            <article className="cap-card">
              <h3>National and metropolitan coordination</h3>
              <p>
                Explore cross-jurisdiction incident visibility for national
                disaster management agencies and metropolitan authorities.
              </p>
            </article>
            <article className="cap-card">
              <h3>Emergency and humanitarian response</h3>
              <p>
                Explore shared advisories, handoffs, and situational updates for
                emergency services and humanitarian organizations.
              </p>
            </article>
            <article className="cap-card">
              <h3>Private infrastructure operations</h3>
              <p>
                Explore authorized sharing of infrastructure status and
                disruptions with operators and public responders.
              </p>
            </article>
          </div>
        </section>
        <AboutContent />
      </main>
      <PublicFooter />
    </>
  );
}
