import Image from 'next/image';
import { ArrowUpRight, Mail, Navigation } from 'lucide-react';

const team = [
  [
    '/team/david-genesis-pedeglorio.png',
    'David Genesis Pedeglorio',
    'Founder, Product & Technology',
    'Founder and CEO of Filipino Web Development Peers, a community of 17,000+ technology professionals. Software engineer, fractional CTO, startup adviser, community builder, and PH100 2024 honoree.',
  ],
  [
    '/team/chinie-barunday.png',
    'Chinie Barunday',
    'Growth & Product Experience Lead',
    'Entrepreneur, UI/UX designer, digital marketing strategist, FWDP CMO, GeNie Works Co-Founder and Co-CEO, and StellarPH PH100 2025 honoree.',
  ],
  [
    '/team/paul-torrizo-katigbak.png',
    'Paul Torrizo Katigbak',
    'Business Development & Operations Lead',
    'Banking and financial-services professional with nearly 20 years of experience, including almost 18 years as Assistant Business Manager at BPI. Experienced in sales, operations, customer relationship management, and team supervision.',
  ],
];
export const skywalker = [
  ['SimplePlank Blended Wing Body', 'https://youtu.be/LAPA1EWCWHM'],
  ['Ogee', 'https://youtu.be/VXbnW17zKc0'],
  ['Makiling', 'https://youtu.be/1DEGn-yEiUg'],
];
export function AboutContent() {
  return (
    <section className="about-section">
      <div className="public-wrap public-section">
        <div className="section-intro">
          <p className="eyebrow">About TugonMesh</p>
          <h2>The team behind TugonMesh</h2>
          <p>
            We are exploring local government use cases in the Philippines,
            beginning with potential opportunities in Laguna.
          </p>
        </div>
        <div className="team-grid">
          {team.map(([headshot, name, role, bio]) => (
            <article key={name} className="cap-card">
              <Image
                className="team-headshot"
                src={headshot}
                alt=""
                width={96}
                height={96}
              />
              <h3>{name}</h3>
              <small>{role}</small>
              <p>{bio}</p>
            </article>
          ))}
        </div>
        <div className="team-grid about-extras">
          <article className="cap-card">
            <div className="cap-icon">
              <Navigation size={19} />
            </div>
            <h3>Skywalker technology references</h3>
            <p>Exploratory technology partnership — not finalized.</p>
            <div className="reference-links">
              {skywalker.map(([name, href]) => (
                <a href={href} key={href} target="_blank" rel="noreferrer">
                  {name} <ArrowUpRight size={14} />
                </a>
              ))}
            </div>
          </article>
          <article className="cap-card">
            <div className="cap-icon">
              <Mail size={19} />
            </div>
            <h3>Partnership inquiries</h3>
            <p>
              This prototype does not send messages. Explore the supporting
              community through Filipino Web Development Peers.
            </p>
            <a
              className="text-link"
              href="https://www.fwdp.org"
              target="_blank"
              rel="noreferrer"
            >
              Visit FWDP <ArrowUpRight size={14} />
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
