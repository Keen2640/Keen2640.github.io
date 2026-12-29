import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { KnotStage } from './demos/KnotStage'
import { GridDemo } from './demos/GridDemo'
import { EpicsViz, JobFitViz } from './demos/ProjectViz'
import { coursework, experience, measures, nextrun, profile, projects, skills, type Project } from './data'
import { LoopClip } from './demos/LoopClip'
import { SplatDemo } from './demos/SplatDemo'
import { startMotion } from './motion'

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]

const YEAR = new Date().getFullYear()

function SectionHead({ n, kicker, title }: { n: string; kicker: string; title: ReactNode }) {
  return (
    <div className="sec-head">
      <div className="kicker">
        <span className="kicker-n">{n}</span>
        {kicker}
      </div>
      <h2>{title}</h2>
    </div>
  )
}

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

function Arrow() {
  return (
    <svg className="arrow" width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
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
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className={active === s.id ? 'is-active' : ''} onClick={() => setOpen(false)}>
                  <span className="nav-n">0{i + 1}</span>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a className="nav-cta" href={profile.linkedin} target="_blank" rel="noreferrer">
          Say hi <Arrow />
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
      <div className="hero-glow" aria-hidden />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="hero-tag">CS at UT Dallas, class of 2028</p>
          <h1 className="hero-name">
            <span className="line">
              <span className="line-in">{profile.first}</span>
            </span>{' '}
            <span className="line">
              <span className="line-in">{profile.last}</span>
            </span>
          </h1>
          <p className="hero-lede">
            I build <strong>computer vision and ML systems</strong> and measure whether they actually work. Right now: teaching a phone
            camera to keep the box score of a basketball game.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#work">
              See the work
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
      <div className="wrap hero-strip">
        {[
          ['95%', 'of shots caught on 543 NBA clips'],
          ['0.3 ft', 'median court-mapping error'],
          ['24.4→7.2 ms', 'PostgreSQL query, one index'],
          ['8.5%', 'cheaper EV charging than off-peak'],
        ].map(([v, l]) => (
          <div key={l} className="strip-item">
            <div className="strip-v">{v}</div>
            <div className="strip-l">{l}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

// Three cards on how the numbers on this site are produced, each linking to the page that shows it.
function Measure() {
  return (
    <div className="measure is-on" aria-labelledby="measure-h">
      <h3 id="measure-h" className="measure-h">
        How I measure
      </h3>
      <div className="measure-grid">
        {measures.map((m, i) => (
          <div key={m.kicker} className="measure-card">
            <div className="ruler" aria-hidden>
              {Array.from({ length: 24 }, (_, k) => (
                <span key={k} className={k % 6 === 0 ? 'major' : undefined} />
              ))}
            </div>
            <div className="measure-k">
              <span className="kicker-n">0{i + 1}</span>
              {m.kicker}
            </div>
            <div className="measure-v">
              <span>{m.value}</span>
              <span className="measure-u">{m.unit}</span>
            </div>
            <p>{m.text}</p>
            <a className="measure-link" href={m.link.href} {...(m.link.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
              {m.link.label}
              <span aria-hidden> →</span>
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}

function About() {
  return (
    <section id="about" className="section">
      <div className="wrap">
        <SectionHead n="01" kicker="About" title={<>A model is only as good as <em>its test set says.</em></>} />
        <div className="about-grid">
          <div className="about-copy">
            <p>
              I'm a Computer Science student at UT Dallas. Most of what I build sits where machine learning meets a real product: the model is
              half the job, and the other half is the backend, the app, and the evaluation that tells you whether it actually works.
            </p>
            <p>
              Right now I lead the computer vision side of <strong>NextRun</strong> at the AIS club, working on the pipeline that turns basketball
              video into stats, and I lead software development at <strong>EPICS</strong>, where our platform replaced a team's worth of
              spreadsheets.
            </p>
            <p>
              On my own time I build things with real stakes and real numbers: a charging planner for an actual Tesla, a job-posting classifier
              trained on 40K labelled postings, and an LLM agent runtime that can't run anything unchecked.
            </p>
          </div>
          <div className="about-card">
            <dl>
              <div>
                <dt>School</dt>
                <dd>{profile.school}</dd>
              </div>
              <div>
                <dt>Degree</dt>
                <dd>
                  {profile.degree} · {profile.grad}
                </dd>
              </div>
              <div>
                <dt>Based in</dt>
                <dd>{profile.location}</dd>
              </div>
              <div>
                <dt>Now</dt>
                <dd>CV lead at NextRun · Lead dev at EPICS</dd>
              </div>
            </dl>
            <div className="course">
              <div className="course-t">Coursework</div>
              <ul className="chips">
                {coursework.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <Measure />
      </div>
    </section>
  )
}

function Spotlight({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`spot ${className ?? ''}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
      }}
    >
      {children}
    </div>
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
            {l.label} <Arrow />
          </a>
        )
      })}
    </div>
  )
}

function Stack({ items }: { items: string[] }) {
  return (
    <ul className="stack">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  )
}

function Featured() {
  const p = nextrun
  return (
      <Spotlight className="featured">
        <div className="f-top">
          <div>
            <div className="p-kicker">
              <span className="badge">Featured</span>
              {p.kicker}
            </div>
            <h3 className="f-name">{p.name}</h3>
          </div>
          <div className="p-period">{p.period}</div>
        </div>
        <p className="f-summary">{p.summary}</p>
        <figure className="f-clip">
          <LoopClip />
          <figcaption>Real NextRun output on a pickup game: tracking, team assignment, ball flight, court mapping and the live box score.</figcaption>
        </figure>
        <div className="f-metrics">
          {p.metrics.map((m) => (
            <div className="metric" key={m.label}>
              <div className="metric-v">{m.value}</div>
              <div className="metric-l">{m.label}</div>
              {m.detail && <div className="metric-d">{m.detail}</div>}
            </div>
          ))}
        </div>
        <div className="f-body">
          <ul className="p-points">
            {p.points.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <ol className="pipeline" aria-label="How NextRun works">
            {['Phone or game video', 'Players: YOLO26 pose', 'Ball + rim: YOLO26', 'Court: 24 keypoints', 'Tracking + OSNet re-ID', 'Shots, makes, 3s, assists, rebounds'].map(
              (s, i) => (
                <li className="pipe-step" key={s}>
                  <span className="pipe-n">{String(i + 1).padStart(2, '0')}</span>
                  {s}
                </li>
              ),
            )}
          </ol>
        </div>
        <div className="p-foot">
          <Stack items={p.stack} />
          <Links p={p} />
        </div>
      </Spotlight>
  )
}

function ProjectCard({ p, extra }: { p: Project; extra?: ReactNode }) {
  return (
    <div className="pc-wrap">
      <Spotlight className="pc">
        <div className="pc-head">
          <div className="p-kicker">{p.kicker}</div>
          <div className="p-period">{p.period}</div>
        </div>
        <h3 className="pc-name">{p.name}</h3>
        <p className="pc-summary">{p.summary}</p>
        {extra ?? (
          <div className="pc-metrics">
            {p.metrics.map((m) => (
              <div key={m.label}>
                <div className="metric-v sm">{m.value}</div>
                <div className="metric-l">{m.label}</div>
              </div>
            ))}
          </div>
        )}
        <ul className="p-points">
          {p.points.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <div className="p-foot">
          <Stack items={p.stack} />
          <Links p={p} />
        </div>
      </Spotlight>
    </div>
  )
}

// A project with a playable demo next to its write-up.
function DemoPanel({ p, title, children, flip }: { p: Project; title: string; children: ReactNode; flip?: boolean }) {
  return (
    <div className="demo-wrap">
      <Spotlight className={`demo ${flip ? 'is-flip' : ''}`}>
        <div className="demo-info">
          <div className="p-kicker">
            <span className="badge badge-try">Try it</span>
            {p.kicker}
          </div>
          <h3 className="demo-name">{p.name}</h3>
          <p className="demo-title">{title}</p>
          <p className="pc-summary">{p.summary}</p>
          <div className="pc-metrics">
            {p.metrics.map((m) => (
              <div key={m.label}>
                <div className="metric-v sm">{m.value}</div>
                <div className="metric-l">{m.label}</div>
              </div>
            ))}
          </div>
          <ul className="p-points">
            {p.points.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <div className="p-foot">
            <Stack items={p.stack} />
            <Links p={p} />
          </div>
        </div>
        <div className="demo-stage">{children}</div>
      </Spotlight>
    </div>
  )
}

function Work() {
  const byId = (id: string) => projects.find((p) => p.id === id)!
  const rest = projects.filter((p) => !['splatcore', 'ember-gs'].includes(p.id))
  return (
    <section id="work" className="section">
      <div className="wrap">
        <SectionHead n="02" kicker="Selected work" title={<>Things I built. <em>Some of them you can play with.</em></>} />
        <div className="deck">
          <div className="deck-item">
            <Featured />
          </div>
          <div className="deck-item">
            <DemoPanel p={byId('splatcore')} title="8,000 random blobs, trained into a 3D scene" flip>
              <SplatDemo />
            </DemoPanel>
          </div>
          <div className="deck-item">
            <DemoPanel p={byId('ember-gs')} title="What happens when a million EVs charge at once">
              <GridDemo />
            </DemoPanel>
          </div>
        </div>
        <div className="pc-grid">
          {rest.map((p) => (
            <ProjectCard key={p.id} p={p} extra={p.id === 'jobfit' ? <JobFitViz /> : p.id === 'epics' ? <EpicsViz /> : undefined} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <SectionHead n="03" kicker="Experience" title={<>Where I've <em>shipped.</em></>} />
        <div className="timeline">
          {experience.map((r) => (
            <div key={r.title} className="tl-item">
              <div className="tl-when">{r.period}</div>
              <div className="tl-main">
                <h3>{r.title}</h3>
                <div className="tl-org">
                  {r.org} · {r.where}
                </div>
                <ul className="p-points">
                  {r.points.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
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
        <SectionHead n="04" kicker="Toolkit" title={<>What I <em>reach for.</em></>} />
        <div className="skills-grid">
          {skills.map((g) => (
            <div key={g.group} className="skill-group">
              <h3>{g.group}</h3>
              <ul className="chips">
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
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
    { label: 'LinkedIn', sub: 'Send me a message', handle: 'in/aniketh-sriramoju', href: profile.linkedin, icon: <LinkedInIcon />, primary: true },
    { label: 'GitHub', sub: 'Read the code', handle: '@Keen2640', href: profile.github, icon: <GitHubIcon />, primary: false },
    { label: 'Resume', sub: 'Download the PDF', handle: 'one page', href: profile.resume, icon: <DownloadIcon />, primary: false, download: true },
    ...(profile.email ? [{ label: 'Email', sub: 'Write to me', handle: profile.email, href: `mailto:${profile.email}`, icon: null, primary: false }] : []),
  ]
  return (
    <section id="contact" className="section contact">
      <div className="wrap">
        <SectionHead n="05" kicker="Contact" title={<>Working on cameras, models or data? <em>Let's talk.</em></>} />
        <div className="contact-card">
          <div className="contact-glow" aria-hidden="true" />
          <div className="contact-body">
            <div className="contact-main">
              <p className="contact-lede">
                I'm looking for software and machine-learning internships for Summer 2027. If you're building something with
                cameras, models or messy real-world data, I'd like to hear about it.
              </p>
              <div className="contact-links">
                {links.map((l) => (
                  <a
                    key={l.label}
                    className={`contact-link ${l.primary ? 'is-primary' : ''}`}
                    href={l.href}
                    download={'download' in l || undefined}
                    target={l.href.startsWith('http') ? '_blank' : undefined}
                    rel="noreferrer"
                  >
                    <span className="cl-icon">{l.icon}</span>
                    <span className="cl-text">
                      <span className="cl-label">{l.label}</span>
                      <span className="cl-sub">
                        {l.sub}
                        <span className="cl-handle"> · {l.handle}</span>
                      </span>
                    </span>
                    <span className={`cl-arrow ${'download' in l ? 'is-down' : ''}`}>
                      <Arrow />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="contact-foot">
          <a className="to-top" href="#top">
            Back to top
            <span className="to-top-arrow" aria-hidden="true">
              <Arrow />
            </span>
          </a>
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
        </div>
      </footer>
    </>
  )
}
