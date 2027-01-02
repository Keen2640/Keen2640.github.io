import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { KnotStage } from './demos/KnotStage'
import { GridDemo } from './demos/GridDemo'
import { JobFitViz } from './demos/ProjectViz'
import { coursework, experience, nextrun, profile, projects, skills, type Project } from './data'
import { LoopClip } from './demos/LoopClip'
import { SplatDemo } from './demos/SplatDemo'
import { startMotion } from './motion'

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]

const YEAR = new Date().getFullYear()
const BASE = import.meta.env.BASE_URL

function useActiveSection() {
  const [active, setActive] = useState('')
  useEffect(() => {
    const els = ['top', ...SECTIONS.map((s) => s.id)].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id === 'top' ? '' : e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return active
}

function Nav() {
  const active = useActiveSection()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
  }, [open])
  // One highlight that glides to the section you're in
  const links = useRef<HTMLUListElement>(null)
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null)
  useLayoutEffect(() => {
    const place = () => {
      const a = links.current?.querySelector<HTMLElement>('.is-active')
      if (a) setPill({ x: a.offsetLeft, w: a.offsetWidth })
    }
    place()
    document.fonts.ready.then(place)
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [active])
  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <div className="nav-inner">
        <a href="#top" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">AS</span>
          <span className="brand-name">
            <span className="brand-word">{profile.first}</span> <span className="brand-word">{profile.last}</span>
          </span>
        </a>
        <nav aria-label="Sections" className="nav-menu">
          {pill && (
            <span
              className="nav-pill"
              aria-hidden
              style={{ transform: `translateX(${pill.x}px)`, width: pill.w, opacity: active ? 1 : 0 }}
            />
          )}
          <ul className="nav-links" ref={links}>
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className={active === s.id ? 'is-active' : ''} onClick={() => setOpen(false)}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a className="nav-cta" href={profile.resume} download>
          Resume
        </a>
        <button className="nav-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <h1 className="hero-name">
            <span className="line">
              <span className="line-in">{profile.first}</span>
            </span>{' '}
            <span className="line">
              <span className="line-in">{profile.last}</span>
            </span>
          </h1>
          <p className="hero-lede">
            I'm a computer science student at UT Dallas working on computer vision and machine learning. Right now I lead the vision
            side of <a href="#work">NextRun</a>, which films a pickup basketball game and keeps the box score.
          </p>
          <p className="hero-ask">Looking for a software or ML internship for Summer 2027.</p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#work">
              See my projects
            </a>
            <div className="hero-links">
              <a className="btn" href={profile.resume} download>
                <DownloadIcon />
                Resume
              </a>
              <a className="btn btn-round" href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn">
                <LinkedInIcon />
              </a>
              <a className="btn btn-round" href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
                <GitHubIcon />
              </a>
            </div>
          </div>
        </div>
        <KnotStage />
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="section">
      <div className="wrap">
        <h2 className="sec-h">About me</h2>
        <div className="about-grid">
          <div className="about-copy">
            <p>
              Most of what I build starts with a machine learning model, and I usually end up writing the backend and the app around it too.
            </p>
            <p>
              At UT Dallas I lead computer vision for NextRun in the AIS club, and I'm the lead developer at EPICS, where our app replaced
              the spreadsheets a 50-person team was using to track projects, tasks and attendance. In summer 2024 I was a software
              intern at Aristo AI.
            </p>
            <p>
              On my own I've built a 3D renderer and a language model engine from scratch in C++, a planner that decides when a real Tesla
              should charge, and a job-posting classifier.
            </p>
            <p>
              I test on data the model hasn't seen, and I write down what didn't work. You can see{' '}
              <a href={`${BASE}projects/nextrun/`}>what NextRun still misses</a>, or how{' '}
              <a href={`${BASE}projects/ember-gs/`}>my price forecaster barely beat the market's own forecast</a>.
            </p>
          </div>
          <dl className="facts">
            <div>
              <dt>School</dt>
              <dd>{profile.school}</dd>
            </div>
            <div>
              <dt>Degree</dt>
              <dd>{profile.degree}, May 2028</dd>
            </div>
            <div>
              <dt>Based in</dt>
              <dd>{profile.location}</dd>
            </div>
            <div>
              <dt>Classes</dt>
              <dd>{coursework.join(', ')}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}

function Links({ p }: { p: Project }) {
  if (!p.links.length) return null
  return (
    <div className="p-links">
      {p.links.map((l) => {
        const external = /^https?:/.test(l.href)
        const where = external ? (l.href.includes('github.com') ? ' on GitHub' : '') : ''
        return (
          <a
            key={l.href}
            href={l.href}
            {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
            aria-label={`${p.name} ${l.label.toLowerCase()}${where}`}
          >
            {l.label}
          </a>
        )
      })}
    </div>
  )
}

function Foot({ p }: { p: Project }) {
  return (
    <div className="p-foot">
      <p className="stack">Built with {p.stack.join(', ')}</p>
      <Links p={p} />
    </div>
  )
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="p-points">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  )
}

function NextRun() {
  const p = nextrun
  // The three that matter to someone watching a game; the case study has all of them
  const figures = p.metrics.filter((m) => ['95%', '79%', '0.3 ft'].includes(m.value))
  return (
    <div className="panel featured">
      <div className="f-top">
        <h3 className="f-name">{p.name}</h3>
        <div className="p-about">
          {p.kicker}
          <br />
          {p.period}
        </div>
      </div>
      <p className="f-summary">{p.summary}</p>
      <figure className="f-clip">
        <LoopClip />
        <figcaption>NextRun's own output on a pickup game. Press play to watch it track the ball and keep score.</figcaption>
      </figure>
      <div className="f-body">
        <div>
          <Points items={p.points} />
          <p className="f-misses">
            <strong>What it still gets wrong:</strong> assists and offensive rebounds. It misses the assist in 108 of the 153 test
            clips that have one, and the rebound in 46 of 100.
          </p>
        </div>
        <dl className="figures">
          {figures.map((m) => (
            <div key={m.label}>
              <dt>{m.value}</dt>
              <dd>
                {m.label}
                <span>{m.detail}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <Foot p={p} />
    </div>
  )
}

// A project with something to play with next to its write-up.
function DemoPanel({ p, children, flip }: { p: Project; children: ReactNode; flip?: boolean }) {
  return (
    <div className={`panel demo ${flip ? 'is-flip' : ''}`}>
      <div className="demo-info">
        <h3 className="demo-name">{p.name}</h3>
        <div className="p-about">
          {p.kicker}, <span className="p-period">{p.period}</span>
        </div>
        <p className="pc-summary">{p.summary}</p>
        <Points items={p.points} />
        <Foot p={p} />
      </div>
      <div className="demo-stage">{children}</div>
    </div>
  )
}

function SmallProject({ p, children }: { p: Project; children?: ReactNode }) {
  return (
    <article className="pc">
      <h3 className="pc-name">{p.name}</h3>
      <div className="p-about">
        {p.kicker}, <span className="p-period">{p.period}</span>
      </div>
      <p className="pc-summary">{p.summary}</p>
      {children}
      <Points items={p.points} />
      <Foot p={p} />
    </article>
  )
}

function Work() {
  const byId = (id: string) => projects.find((p) => p.id === id)!
  return (
    <section id="work" className="section">
      <div className="wrap">
        <h2 className="sec-h">Projects</h2>
        <div className="deck">
          <div className="deck-item">
            <NextRun />
          </div>
          <div className="deck-item">
            <DemoPanel p={byId('splatcore')} flip>
              <SplatDemo />
            </DemoPanel>
          </div>
          <div className="deck-item">
            <DemoPanel p={byId('ember-gs')}>
              <GridDemo />
            </DemoPanel>
          </div>
        </div>
        <div className="pc-grid">
          <SmallProject p={byId('llm-engine')} />
          <SmallProject p={byId('jobfit')}>
            <JobFitViz />
          </SmallProject>
          <SmallProject p={byId('aios')} />
          <SmallProject p={byId('epics')} />
        </div>
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <h2 className="sec-h">Experience</h2>
        <div className="timeline">
          {experience.map((r) => (
            <div key={r.title} className="tl-item">
              <div className="tl-when">{r.period}</div>
              <div className="tl-main">
                <h3>{r.title}</h3>
                <div className="tl-org">
                  {r.org}, {r.where}
                </div>
                <Points items={r.points} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Skills() {
  return (
    <section id="skills" className="section">
      <div className="wrap">
        <h2 className="sec-h">Skills</h2>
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

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ci-icon">
      <path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-1 1.83-1.8 3.77-1.8 4.03 0 4.87 2.5 4.87 5.75v5.55h-4v-4.9c0-1.17-.02-2.67-1.63-2.67-1.63 0-1.88 1.27-1.88 2.58v4.99h-4v-11Z" />
    </svg>
  )
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ci-icon">
      <path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ci-icon">
      <path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Contact() {
  const links = [
    { label: 'LinkedIn', sub: 'Send me a message', href: profile.linkedin, icon: <LinkedInIcon /> },
    { label: 'GitHub', sub: 'Read my code', href: profile.github, icon: <GitHubIcon /> },
    { label: 'Resume', sub: 'One page, PDF', href: profile.resume, icon: <DownloadIcon />, download: true },
    ...(profile.email ? [{ label: 'Email', sub: profile.email, href: `mailto:${profile.email}`, icon: null }] : []),
  ]
  return (
    <section id="contact" className="section contact">
      <div className="wrap">
        <h2 className="sec-h">Get in touch</h2>
        <p className="contact-lede">
          I'm looking for a software or machine learning internship for Summer 2027. If your team works on something like the projects
          above, please message me on LinkedIn.
        </p>
        <div className="contact-links">
          {links.map((l) => (
            <a
              key={l.label}
              className="contact-link"
              href={l.href}
              download={'download' in l || undefined}
              target={l.href.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
            >
              {l.icon}
              <span>
                <span className="cl-label">{l.label}</span>
                <span className="cl-sub">{l.sub}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function App() {
  useLayoutEffect(startMotion, [])
  return (
    <>
      <a className="skip" href="#about">
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero />
        <About />
        <Work />
        <Experience />
        <Skills />
        <Contact />
      </main>
      <footer className="footer">
        <div className="wrap footer-inner">
          <span>© {YEAR} Aniketh Sriramoju</span>
          <a href="#top">Back to top</a>
        </div>
      </footer>
    </>
  )
}
