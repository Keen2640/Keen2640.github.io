import { useEffect, useRef, useState, type ReactNode } from 'react'
import { MotionConfig, motion, useScroll, useSpring, type Variants } from 'motion/react'
import { CourtStage } from './hero/CourtStage'
import { AgentDemo } from './demos/AgentDemo'
import { GridDemo } from './demos/GridDemo'
import { CountUp } from './demos/CountUp'
import { EpicsViz, JobFitViz } from './demos/ProjectViz'
import { coursework, experience, measures, nextrun, profile, projects, skills, type Project } from './data'
import { LoopClip } from './demos/LoopClip'
import { SplatDemo } from './demos/SplatDemo'
import { Tour } from './demos/Tour'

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
  hidden: { opacity: 0, y: 28, filter: 'blur(6px)' },
  show: (i: number = 0) => ({ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease, delay: i * 0.08 } }),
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
                  {active === s.id && (
                    <motion.span className="nav-pill" layoutId="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 34 }} aria-hidden />
                  )}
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

function Hero({ onTour }: { onTour: () => void }) {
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
            <button className="btn btn-primary btn-tour" onClick={onTour}>
              <span className="tour-play" aria-hidden="true" />
              The 30-second version
            </button>
            <a className="btn" href="#work">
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

// Three cards on how the numbers on this site are produced. Each has a small ruler whose ticks fill in
// when it scrolls into view (instantly with reduced motion), and links to the page that shows it.
function Measure() {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (on) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true)
          io.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [on])
  return (
    <div className={`measure ${on ? 'is-on' : ''}`} ref={ref} aria-labelledby="measure-h">
      <h3 id="measure-h" className="measure-h">
        How I measure
      </h3>
      <div className="measure-grid">
        {measures.map((m, i) => (
          <Reveal key={m.kicker} i={i} className="measure-card">
            <div className="ruler" aria-hidden>
              {Array.from({ length: 24 }, (_, k) => (
                <span key={k} style={{ transitionDelay: `${i * 120 + k * 22}ms` }} className={k % 6 === 0 ? 'major' : undefined} />
              ))}
            </div>
            <div className="measure-k">
              <span className="kicker-n">0{i + 1}</span>
              {m.kicker}
            </div>
            <div className="measure-v">
              <CountUp value={m.value} />
              <span className="measure-u">{m.unit}</span>
            </div>
            <p>{m.text}</p>
            <a className="measure-link" href={m.link.href} {...(m.link.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
              {m.link.label}
              <span aria-hidden> →</span>
            </a>
          </Reveal>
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
          <Reveal className="about-copy">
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
          </Reveal>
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
          <LoopClip />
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
  const rest = projects.filter((p) => !['splatcore', 'ember-gs', 'aios'].includes(p.id))
  return (
    <section id="work" className="section">
      <div className="wrap">
        <SectionHead n="02" kicker="Selected work" title={<>Things I built. <em>Some of them you can play with.</em></>} />
        <Featured />
        <DemoPanel p={byId('splatcore')} title="Watch 8,000 random Gaussians turn into a 3D scene" flip>
          <SplatDemo />
        </DemoPanel>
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

const STATUS: [string, string][] = [
  ['status', 'open to internships'],
  ['when', 'Summer 2027'],
  ['roles', 'SWE · ML · computer vision'],
  ['school', 'UT Dallas · May 2028'],
  ['based', profile.location],
  ['reply', 'LinkedIn is fastest'],
]

const line: Variants = {
  hidden: { opacity: 0, x: -8 },
  show: (i: number) => ({ opacity: 1, x: 0, transition: { duration: 0.45, ease, delay: 0.35 + i * 0.12 } }),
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
        <motion.div
          className="contact-card"
          initial={{ opacity: 0, y: 40, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.9, ease }}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
            e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
          }}
        >
          <div className="contact-glow" aria-hidden="true" />
          <div className="contact-body">
            <div className="contact-main">
              <p className="contact-lede">
                I'm looking for software and machine-learning internships for Summer 2027. If you're building something with
                cameras, models or messy real-world data, I'd like to hear about it.
              </p>
              <div className="contact-links">
                {links.map((l, i) => (
                  <motion.a
                    key={l.label}
                    className={`contact-link ${l.primary ? 'is-primary' : ''}`}
                    href={l.href}
                    download={'download' in l || undefined}
                    target={l.href.startsWith('http') ? '_blank' : undefined}
                    rel="noreferrer"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease, delay: 0.2 + i * 0.1 }}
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
                  </motion.a>
                ))}
              </div>
            </div>
            <motion.aside className="contact-status" aria-label="Availability" initial="hidden" whileInView="show" viewport={{ once: true }}>
              <div className="cs-bar">
                <span className="cs-live">
                  <span className="cs-ping" aria-hidden="true" />
                  Available
                </span>
                <span className="hud-dim">aniketh.status</span>
              </div>
              <dl className="cs-lines">
                {STATUS.map(([k, v], i) => (
                  <motion.div key={k} className="cs-line" variants={line} custom={i}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </motion.div>
                ))}
              </dl>
              <span className="cs-caret" aria-hidden="true" />
            </motion.aside>
          </div>
        </motion.div>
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
  // The tour also opens from a link to /#tour (handy to send to someone)
  const [tour, setTour] = useState(() => window.location.hash === '#tour')
  useEffect(() => {
    const onHash = () => window.location.hash === '#tour' && setTour(true)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const closeTour = () => {
    setTour(false)
    if (window.location.hash === '#tour') history.replaceState(null, '', window.location.pathname + window.location.search)
  }
  return (
    <MotionConfig reducedMotion="user">
      <Tour open={tour} onClose={closeTour} />
      <a className="skip" href="#about">
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero onTour={() => setTour(true)} />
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
    </MotionConfig>
  )
}
