import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  Cctv,
  CirclePlay,
  Drone,
  Waves,
  MapPin,
  Truck,
  Siren,
  CloudSun,
  RadioTower,
  Monitor,
  Menu,
} from 'lucide-react';
import { Brand } from '@/components/brand';
import s from './home.module.css';

const leadership = [
  [
    '/team/david-genesis-pedeglorio.png',
    'David Genesis Pedeglorio',
    'Founder & Technology Lead',
    'David is the founder and CEO of Filipino Web Development Peers. He works as a software engineer, fractional CTO and startup adviser.',
  ],
  [
    '/team/chinie-barunday.png',
    'Chinie Barunday',
    'Product & Marketing Lead',
    'Chinie is a UI/UX designer and digital marketing strategist. She serves as FWDP’s chief marketing officer and co-founded GeNie Works.',
  ],
  [
    '/team/paul-torrizo-katigbak.png',
    'Paul Katigbak',
    'Business Development & Government Relations',
    'Paul has nearly 20 years of experience in banking and financial services, including almost 18 years as Assistant Business Manager at BPI.',
  ],
];

const ecosystem = [
  ['CRYMTON', 'Technology focus', 'CCTV and electric vehicle solutions.'],
  [
    'Skywalker',
    'Exploratory collaboration',
    'Potential uses for drones include aerial assessment and emergency logistics.',
  ],
  [
    'Synerflight',
    'Exploratory collaboration',
    'Aerial technology for community response is an area of exploration.',
  ],
  [
    'EDACPOWER',
    'Potential collaboration',
    'Industrial automation and hardware are areas for possible collaboration. Rommel Sebastian advises TugonMesh in an individual capacity.',
  ],
];

function FwdpLogo({ light = false }) {
  return (
    <a href="https://www.fwdp.org/" className={s.fwdp}>
      {light && 'Powered by'}
      <Image
        src={light ? '/branding/fwdp-light.png' : '/branding/fwdp.png'}
        alt="FWDP"
        width={2751}
        height={1208}
        unoptimized
      />
    </a>
  );
}

const areas = [
  [
    Siren,
    'Disaster Response',
    'Verify a flood alert, assign a local team and publish a road advisory.',
    '/demo?guide=1',
  ],
  [
    CloudSun,
    'Environmental Monitoring',
    'Set station thresholds and review changes in rainfall and water levels.',
    '/demo?view=weather',
  ],
  [
    MapPin,
    'Smart Tourism',
    'Help visitors plan safer routes around closed roads and affected destinations.',
    null,
  ],
  [
    Drone,
    'Aerial Technology',
    'Approve a simulated flight request and attach an observation to the incident.',
    '/demo?view=aero',
  ],
  [
    Truck,
    'Emergency Logistics',
    'Match relief supplies and available vehicles to communities requesting aid.',
    null,
  ],
] as const;
const stages = [
  ['Detect', 'A roadside camera flags standing water in Bay, Laguna.'],
  ['Verify', 'An operator checks the evidence and confirms the alert.'],
  ['Assess', 'A human approves an aerial assessment of the road.'],
  [
    'Coordinate',
    'A dispatcher assigns the Bay team and updates provincial command.',
  ],
  [
    'Respond',
    'Residents receive an advisory. Field confirmation closes the incident.',
  ],
];
function Navigation() {
  return (
    <nav aria-label="Main navigation">
      <a href="#platform">Solutions</a>
      <a href="#workflow">How it works</a>
      <a href="#roadmap">Technology</a>
      <Link href="/about">About</Link>
      <a href="#contact">Contact</a>
    </nav>
  );
}
export default function Home() {
  return (
    <div className={s.home}>
      <header>
        <div className={s.wrap}>
          <Brand />
          <Navigation />
          <Link href="/demo" className={s.button}>
            Launch Demo <ArrowUpRight size={17} />
          </Link>
          <details>
            <summary aria-label="Navigation menu">
              <Menu />
            </summary>
            <Navigation />
          </details>
        </div>
      </header>
      <main>
        <section className={s.hero}>
          <Image
            alt=""
            src="/laguna-illustration.webp"
            fill
            priority
            sizes="100vw"
            unoptimized
          />
          <div className={s.wrap}>
            <div className={s.copy}>
              <div className={s.kicker}>
                Civic technology for the Philippines
              </div>
              <h1>
                One platform. <br />
                Safer, smarter <br />
                <em>communities.</em>
              </h1>
              <p>
                TugonMesh brings local governments, responders and residents
                together to spot risks, verify incidents and coordinate a
                response.
              </p>
              <div className={s.actions}>
                <Link className={s.button} href="/demo">
                  Launch Interactive Demo <ArrowRight size={18} />
                </Link>
                <Link href="/demo?guide=1">
                  <CirclePlay size={20} /> Explore Guided Scenario
                </Link>
              </div>
              <small>
                Interactive prototype · All data and actions are simulated
              </small>
              <FwdpLogo light />
            </div>
            <div className={s.network}>
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M24 49 L69 19 L76 71 Z" />
              </svg>
              {(
                [
                  [Drone, 'Aerial assessment', 'aero'],
                  [Cctv, 'Road camera', 'cctv'],
                  [Waves, 'Water level', 'weather'],
                ] as const
              ).map(([Icon, label, id]) => (
                <Link key={id} href={'/demo?view=' + id}>
                  <Icon size={22} />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
            <div className={s.place}>
              <MapPin size={15} /> Laguna, Philippines · Illustrative view
            </div>
          </div>
        </section>
        <section id="platform" className={s.wrap}>
          <div className={s.kicker}>Solution areas</div>
          <h2>One shared view of community needs</h2>
          <div className={s.grid}>
            {areas.map(([Icon, title, description, url]) => (
              <article key={title}>
                <Icon />
                <h3>{title}</h3>
                <p>{description}</p>
                {url ? (
                  <Link href={url}>
                    Try simulation <ArrowUpRight size={16} />
                  </Link>
                ) : (
                  <small>Planned concept</small>
                )}
              </article>
            ))}
          </div>
        </section>
        <section id="workflow" className={s.dark}>
          <div className={s.wrap}>
            <div className={s.kicker}>How it works</div>
            <h2>Follow a simulated flood response</h2>
            <ol className={s.grid}>
              {stages.map(([title, body], i) => (
                <li key={title}>
                  <b>0{i + 1}</b>
                  {i < 4 && <ArrowRight />}
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
            <Link className={s.button} href="/demo?guide=1">
              Start the guided scenario <ArrowRight size={18} />
            </Link>
          </div>
        </section>
        <section id="roadmap" className={s.wrap}>
          <div className={s.kicker}>Technology architecture</div>
          <h2>How the network could connect</h2>
          <p>
            The prototype runs in your browser with fictional records. Live
            hardware and cloud integrations are planned.
          </p>
          <div className={s.flow}>
            {(
              [
                [
                  Cctv,
                  'Sensors, CCTV and drones',
                  'Stations could report conditions alongside camera alerts and approved aerial observations.',
                ],
                [
                  RadioTower,
                  'Local gateways',
                  'Gateways could standardize and forward observations from different devices.',
                ],
                [
                  Monitor,
                  'Cloud dashboard',
                  'Operators could review evidence, coordinate teams and share verified updates.',
                ],
              ] as const
            ).map(([Icon, title, body]) => (
              <article key={title}>
                <Icon />
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>
        <section
          id="leadership"
          className={s.wrap}
          aria-labelledby="team-title"
        >
          <div className={s.kicker}>People behind TugonMesh</div>
          <h2 id="team-title">Leadership &amp; Technical Expertise</h2>
          <div className={s.leads}>
            {leadership.map(([photo, name, role, bio]) => (
              <article key={name}>
                <Image src={photo} alt="" width={160} height={160} />
                <h3>{name}</h3>
                <strong>{role}</strong>
                <p>{bio}</p>
              </article>
            ))}
          </div>
          <div className={s.adviser}>
            <h3>Rommel Sebastian</h3>
            <strong>Technical Adviser</strong>
            <p>Country Manager of EDACPOWER</p>
          </div>
        </section>
        <section
          id="ecosystem"
          className={s.wrap}
          aria-labelledby="ecosystem-title"
        >
          <div className={s.kicker}>Support and collaboration</div>
          <h2 id="ecosystem-title">Technology &amp; Partnership Ecosystem</h2>
          <div className={s.community}>
            <FwdpLogo />
            <div>
              <h3>Filipino Web Development Peers (FWDP)</h3>
              <p>
                FWDP’s community of 17,000+ technology professionals supports
                software development for TugonMesh.
              </p>
            </div>
          </div>
          <dl className={s.directory}>
            {ecosystem.map(([name, relationship, description]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>
                  <strong>{relationship}</strong> {description}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section className={s.contact} id="contact">
          <div className={s.wrap}>
            <div>
              <div className={s.kicker}>Powered by FWDP.</div>
              <h2>17,000+ members</h2>
              <p>
                TugonMesh is part of the FWDP technology community, where
                Filipino developers share skills and build tools for local
                needs.
              </p>
            </div>
            <div>
              <h2>Explore a partnership</h2>
              <p>
                For pilot discussions, technical collaboration or grant
                inquiries, reach out through FWDP with your organization,
                location and proposed use case.
              </p>
              <a
                className={s.button}
                href="mailto:filipinowebdevelopmentpeers@gmail.com?subject=TugonMesh%20partnership%20inquiry"
              >
                Email FWDP <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className={s.wrap}>
        <Brand />
        <Link href="/about">About TugonMesh</Link>
        <Link href="/citizen">Citizen Portal</Link>
        <Link href="/demo">Command center</Link>
        <FwdpLogo />
      </footer>
    </div>
  );
}
