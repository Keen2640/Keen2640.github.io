import type { ReactNode } from 'react'
import { CourtStage } from './hero/CourtStage'
import { coursework, experience, nextrun, profile, projects, skills, type Project } from './data'

const YEAR = new Date().getFullYear()
const SOURCE = 'https://github.com/Keen2640/Keen2640.github.io'

const NAV = [
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

// The four numbers up top, each with where it was measured. All of them also appear in src/data.ts.
const BOX_SCORE = [
  { project: 'NextRun', value: '95%', what: 'of shots caught, zero false shots', where: '543 labelled NBA clips' },
  { project: 'NextRun', value: '0.3 ft', what: 'median court-mapping error', where: '159 real game frames' },
  { project: 'JobFit', value: '24.4 → 7.2 ms', what: 'key PostgreSQL query', where: 'one index, same query' },
  { project: 'ember-gs', value: '8.5%', what: 'cheaper than off-peak charging', where: '364 nights of 2025 prices' },
]

function ExtLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const external = /^https?:/.test(href)
  return (
    <a href={href} className={className} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      {children}
    </a>
  )
}

function Header() {
  return (
    <header className="top">
      <div className="wrap top-inner">
        <a href="#top" className="top-name">
          Aniketh Sriramoju
        </a>
        <nav aria-label="Sections">
          <ul className="top-links">
            {NAV.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="name">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Computer science, UT Dallas, class of 2028</p>
          <h1 id="name" className="hero-name">
            <span>Aniketh</span> <span>Sriramoju</span>
          </h1>
          <p className="hero-intro">
            I train computer vision models and build the software around them. Right now that's NextRun: film a pickup game on your phone and
            it keeps the box score.
          </p>
          <p className="hero-links">
            <a href="#projects">Projects</a>
            <ExtLink href={profile.linkedin}>LinkedIn</ExtLink>
            <ExtLink href={profile.github}>GitHub</ExtLink>
          </p>
        </div>
        <div className="hero-stage">
          <CourtStage />
        </div>
      </div>
    </section>
  )
}

function BoxScore() {
  return (
    <section className="wrap boxscore" aria-labelledby="bs-title">
      <h2 id="bs-title" className="label">
        Box score
      </h2>
      <div className="table-scroll" role="region" aria-labelledby="bs-title" tabIndex={0}>
        <table className="bs">
          <thead>
            <tr>
              <th scope="col">Project</th>
              <th scope="col">Result</th>
              <th scope="col">Measured on</th>
            </tr>
          </thead>
          <tbody>
            {BOX_SCORE.map((r) => (
              <tr key={r.what}>
                <th scope="row">{r.project}</th>
                <td>
                  <span className="bs-v">{r.value}</span> <span className="bs-what">{r.what}</span>
                </td>
                <td className="bs-where">{r.where}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function ProjectLinks({ p }: { p: Project }) {
  if (!p.links.length) return null
  return (
    <p className="p-links">
      {p.links.map((l) => {
        const where = /^https?:/.test(l.href) && l.href.includes('github.com') ? ' on GitHub' : ''
        return (
          <ExtLink key={l.href} href={l.href}>
            <span className="sr-only">
              {p.name} {l.label.toLowerCase()}
              {where}:{' '}
            </span>
            <span aria-hidden>{l.label}</span>
          </ExtLink>
        )
      })}
    </p>
  )
}

function Featured() {
  const p = nextrun
  return (
    <article className="featured" aria-labelledby="p-nextrun">
      <div className="featured-head">
        <p className="p-meta">
          {p.kicker} <span className="p-period">{p.period}</span>
        </p>
        <h3 id="p-nextrun" className="featured-name">
          {p.name}
        </h3>
        <p className="featured-summary">{p.summary}</p>
        <ProjectLinks p={p} />
      </div>
      <div className="featured-body">
        <div className="table-scroll" role="region" aria-label="NextRun results" tabIndex={0}>
          <table className="results">
            <caption>Results on held-out test data</caption>
            <thead>
              <tr>
                <th scope="col">Result</th>
                <th scope="col">What it means</th>
                <th scope="col">Test</th>
              </tr>
            </thead>
            <tbody>
              {p.metrics.map((m) => (
                <tr key={m.label}>
                  <td className="results-v">{m.value}</td>
                  <th scope="row">{m.label}</th>
                  <td className="results-d">{m.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="points">
          {p.points.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="stack">{p.stack.join(', ')}</p>
      </div>
    </article>
  )
}

function ProjectRow({ p }: { p: Project }) {
  return (
    <article className="proj" aria-labelledby={`p-${p.id}`}>
      <p className="p-meta">
        {p.kicker} <span className="p-period">{p.period}</span>
      </p>
      <h3 id={`p-${p.id}`} className="proj-name">
        {p.name}
      </h3>
      <p className="proj-summary">{p.summary}</p>
      <dl className="proj-nums">
        {p.metrics.map((m) => (
          <div key={m.label}>
            <dt>{m.label}</dt>
            <dd>{m.value}</dd>
          </div>
        ))}
      </dl>
      <ul className="points">
        {p.points.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <p className="stack">{p.stack.join(', ')}</p>
      <ProjectLinks p={p} />
    </article>
  )
}

function Projects() {
  return (
    <section id="projects" className="section" aria-labelledby="h-projects">
      <div className="wrap">
        <h2 id="h-projects" className="section-title">
          Projects
        </h2>
        <Featured />
        <div className="proj-grid">
          {projects.map((p) => (
            <ProjectRow key={p.id} p={p} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section id="experience" className="section" aria-labelledby="h-experience">
      <div className="wrap">
        <h2 id="h-experience" className="section-title">
          Experience
        </h2>
        <ol className="jobs">
          {experience.map((r) => (
            <li key={r.title} className="job">
              <p className="job-when">{r.period}</p>
              <div>
                <h3 className="job-title">{r.title}</h3>
                <p className="job-org">
                  {r.org}, {r.where}
                </p>
                <ul className="points">
                  {r.points.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="section" aria-labelledby="h-about">
      <div className="wrap about">
        <h2 id="h-about" className="section-title">
          About
        </h2>
        <div className="about-copy">
          <p>
            I'm a computer science student at UT Dallas, graduating in May 2028. Most of my work is machine learning that has to run inside a
            real product, so I spend as much time on backends, apps and evaluation as on the models themselves.
          </p>
          <p>
            Right now I'm a project mentor for NextRun at the AIS club, where I work on the computer vision side, and the lead software
            developer at EPICS, where I built the platform our 50-person team uses for projects, tasks and attendance.
          </p>
          <p>
            Outside of that I've built a charging planner for a real Tesla, a job-posting classifier and a runtime for LLM agents. When a
            number shows up on this page, it comes from a test set or a backtest in one of those repos.
          </p>
        </div>
        <dl className="facts">
          <div>
            <dt>School</dt>
            <dd>{profile.school}</dd>
          </div>
          <div>
            <dt>Degree</dt>
            <dd>
              {profile.degree}, {profile.grad.replace('Expected', 'expected')}
            </dd>
          </div>
          <div>
            <dt>Coursework</dt>
            <dd>{coursework.join(', ')}</dd>
          </div>
        </dl>
        <h3 className="label skills-title">Tools I use</h3>
        <dl className="facts skills">
          {skills.map((g) => (
            <div key={g.group}>
              <dt>{g.group}</dt>
              <dd>{g.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

function Contact() {
  const links = [
    { label: 'LinkedIn', sub: 'aniketh-sriramoju', href: profile.linkedin },
    { label: 'GitHub', sub: 'Keen2640', href: profile.github },
    ...(profile.email ? [{ label: 'Email', sub: profile.email, href: `mailto:${profile.email}` }] : []),
  ]
  return (
    <section id="contact" className="section contact" aria-labelledby="h-contact">
      <div className="wrap">
        <h2 id="h-contact" className="section-title">
          Contact
        </h2>
        <p className="contact-text">I'm looking for software and machine learning internships. LinkedIn is the best way to reach me.</p>
        <ul className="contact-list">
          {links.map((l) => (
            <li key={l.label}>
              <ExtLink href={l.href}>
                <span className="contact-label">{l.label}</span>
                <span className="contact-sub">{l.sub}</span>
              </ExtLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Header />
      <main id="content">
        <Hero />
        <BoxScore />
        <Projects />
        <Experience />
        <About />
        <Contact />
      </main>
      <footer className="footer">
        <div className="wrap footer-inner">
          <span>© {YEAR} Aniketh Sriramoju</span>
          <ExtLink href={SOURCE}>Source for this site</ExtLink>
        </div>
      </footer>
    </>
  )
}
