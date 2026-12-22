import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useScroll, useSpring, type Variants } from 'motion/react'
import { CourtStage } from './hero/CourtStage'
import { AgentDemo } from './demos/AgentDemo'
import { GridDemo } from './demos/GridDemo'
import { CountUp } from './demos/CountUp'
import { EpicsViz, JobFitViz } from './demos/ProjectViz'
import { coursework, experience, nextrun, profile, projects, skills, type Project } from './data'

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]

const ease = [0.22, 1, 0.36, 1] as const
const YEAR = new Date().getFullYear()

const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.8, ease, delay: i * 0.08 } }),
}

function Reveal({ children, i = 0, className }: { children: ReactNode; i?: number; className?: string }) {
  return (
    <motion.div className={className} variants={rise} custom={i} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-8% 0px' }}>
      {children}
    </motion.div>
  )
}

function SectionHead({ n, kicker, title }: { n: string; kicker: string; title: ReactNode }) {
  return (
    <Reveal className="sec-head">
      <div className="kicker">
        <span className="kicker-n">{n}</span>
        {kicker}
      </div>
      <h2>{title}</h2>
    </Reveal>
  )
}

function useActiveSection() {
  const [active, setActive] = useState('')
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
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
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 })
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])
  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <motion.div className="nav-progress" style={{ scaleX: progress }} />
      <div className="nav-inner">
        <a href="#top" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">AS</span>
          <span className="brand-name">Aniketh Sriramoju</span>
        </a>
        <nav aria-label="Sections" className="nav-menu">
          <ul className="nav-links">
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

const WORDS = ['computer vision', 'ML systems', 'full-stack apps']

function Hero() {
  const [w, setW] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setW((x) => (x + 1) % WORDS.length), 2600)
    return () => clearInterval(id)
  }, [])
  return (
    <section className="hero" id="top">
      <div className="hero-glow" aria-hidden />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <motion.div className="hero-tag" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
            <span className="live-dot" aria-hidden /> CS at UT Dallas · class of 2028
          </motion.div>
          <h1 className="hero-name" aria-label={profile.name}>
            {[profile.first, profile.last].map((part, i) => (
              <span className="line" key={part} aria-hidden>
                <motion.span className="line-in" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1, ease, delay: 0.1 + i * 0.12 }}>
                  {part}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="hero-lede" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.45 }}>
            I build{' '}
            <span className="swap">
              <motion.span key={WORDS[w]} initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, ease }}>
                {WORDS[w]}
              </motion.span>
            </span>{' '}
            and measure whether they actually work. Right now: teaching a phone camera to keep the box score of a basketball game.
          </motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.6 }}>
            <a className="btn btn-primary" href="#work">
              See the work
            </a>
            <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn <Arrow />
            </a>
            <a className="btn" href={profile.github} target="_blank" rel="noreferrer">
              GitHub <Arrow />
            </a>
          </motion.div>
        </div>
        <motion.div className="hero-stage" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1, ease, delay: 0.25 }}>
          <CourtStage />
        </motion.div>
      </div>
      <div className="wrap hero-strip">
        {[
          ['95%', 'of shots caught on 543 NBA clips'],
          ['0.3 ft', 'median court-mapping error'],
          ['24.4→7.2 ms', 'PostgreSQL query, one index'],
          ['8.5%', 'cheaper EV charging than off-peak'],
        ].map(([v, l], i) => (
          <Reveal key={l} i={i} className="strip-item">
            <CountUp className="strip-v" value={v} />
            <div className="strip-l">{l}</div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="section">
      <div className="wrap">
        <SectionHead n="01" kicker="About" title={<>A model is only as good as <em>its test set says.</em></>} />
        <div className="about-grid">
          <Reveal className="about-copy">
            <p>
              I'm a Computer Science student at UT Dallas. Most of what I build sits where machine learning meets a real product: the model is
              half the job, and the other half is the backend, the app, and the evaluation that tells you whether it actually works.
            </p>
            <p>
              Right now I mentor the computer vision side of <strong>NextRun</strong> at the AIS club, training the models that turn basketball
              video into stats, and I lead software development at <strong>EPICS</strong>, where our platform replaced a team's worth of
              spreadsheets.
            </p>
            <p>
              On my own time I build things with real stakes and real numbers: a charging planner for an actual Tesla, a job-posting classifier
              trained on 40K labelled postings, and an LLM agent runtime that can't run anything unchecked.
            </p>
          </Reveal>
          <Reveal i={1} className="about-card">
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
                <dd>CV mentor at NextRun · Lead dev at EPICS</dd>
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
          </Reveal>
        </div>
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
    <Reveal>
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
          <img
            src={`${import.meta.env.BASE_URL}projects/nextrun/nextrun-game.webp`}
            alt="NextRun running on an outdoor pickup game: court lines mapped onto the floor, players tracked with IDs and team-colored rings, the ball and its flight highlighted, a live scoreboard and a court minimap"
            width={880}
            height={495}
            loading="lazy"
            decoding="async"
          />
          <figcaption>Real NextRun output on a pickup game: tracking, team assignment, ball flight, court mapping and the live box score.</figcaption>
        </figure>
        <div className="f-metrics">
          {p.metrics.map((m) => (
            <div className="metric" key={m.label}>
              <CountUp className="metric-v" value={m.value} />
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
    </Reveal>
  )
}

function ProjectCard({ p, i, extra }: { p: Project; i: number; extra?: ReactNode }) {
  return (
    <Reveal i={i % 2} className="pc-wrap">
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
                <CountUp className="metric-v sm" value={m.value} />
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
    </Reveal>
  )
}

// A project with a playable demo next to its write-up.
function DemoPanel({ p, title, children, flip }: { p: Project; title: string; children: ReactNode; flip?: boolean }) {
  return (
    <Reveal className="demo-wrap">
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
                <CountUp className="metric-v sm" value={m.value} />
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
    </Reveal>
  )
}

function Work() {
  const byId = (id: string) => projects.find((p) => p.id === id)!
  const rest = projects.filter((p) => p.id !== 'ember-gs' && p.id !== 'aios')
  return (
    <section id="work" className="section">
      <div className="wrap">
        <SectionHead n="02" kicker="Selected work" title={<>Things I built. <em>Some of them you can play with.</em></>} />
        <Featured />
        <DemoPanel p={byId('ember-gs')} title="What happens when a million EVs charge at once">
          <GridDemo />
        </DemoPanel>
        <DemoPanel p={byId('aios')} title="Watch the agent check itself before it runs anything" flip>
          <AgentDemo />
        </DemoPanel>
        <div className="pc-grid">
          {rest.map((p, i) => (
            <ProjectCard key={p.id} p={p} i={i} extra={p.id === 'jobfit' ? <JobFitViz /> : p.id === 'epics' ? <EpicsViz /> : undefined} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Experience() {
  const line = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: line, offset: ['start 70%', 'end 55%'] })
  const grow = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <SectionHead n="03" kicker="Experience" title={<>Where I've <em>shipped.</em></>} />
        <div className="timeline" ref={line}>
          <motion.div className="tl-progress" style={{ scaleY: grow }} aria-hidden />
          {experience.map((r, i) => (
            <Reveal key={r.title} i={i} className="tl-item">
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
            </Reveal>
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
          {skills.map((g, i) => (
            <Reveal key={g.group} i={i} className="skill-group">
              <h3>{g.group}</h3>
              <motion.ul
                className="chips"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-10% 0px' }}
                variants={{ show: { transition: { staggerChildren: 0.04, delayChildren: 0.15 } } }}
              >
                {g.items.map((s) => (
                  <motion.li
                    key={s}
                    variants={{ hidden: { opacity: 0, y: 8, scale: 0.96 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease } } }}
                  >
                    {s}
                  </motion.li>
                ))}
              </motion.ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const links = [
    { label: 'LinkedIn', sub: 'aniketh-sriramoju', href: profile.linkedin },
    { label: 'GitHub', sub: '@Keen2640', href: profile.github },
    ...(profile.email ? [{ label: 'Email', sub: profile.email, href: `mailto:${profile.email}` }] : []),
  ]
  return (
    <section id="contact" className="section contact">
      <div className="wrap">
        <SectionHead n="05" kicker="Contact" title={<>Working on cameras, models or data? <em>Let's talk.</em></>} />
        <Reveal className="contact-lede">
          <p>I'm looking for software and machine-learning internships. The fastest way to reach me is a message on LinkedIn.</p>
        </Reveal>
        <div className="contact-links">
          {links.map((l, i) => (
            <Reveal key={l.label} i={i}>
              <a className="contact-link" href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                <span className="cl-label">{l.label}</span>
                <span className="cl-sub">{l.sub}</span>
                <span className="cl-arrow">
                  <Arrow />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function App() {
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
          <span className="hud-dim">Built with React, Vite and a canvas full of tracked players.</span>
        </div>
      </footer>
    </>
  )
}
