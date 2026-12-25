// Everything on the site comes from Aniketh's resume and, for NextRun, from the recorded
// test-set evaluations in the NextRun repo (backend/eval, read by backend/src/nextrun_cv/model_metrics.py).
// splatcore numbers come from that repo's README, web/data/manifest.json and `make bench` output.
// Keep every claim here traceable to one of those sources.

export const profile = {
  name: 'Aniketh Sriramoju',
  first: 'Aniketh',
  last: 'Sriramoju',
  role: 'CS @ UT Dallas · computer vision + software',
  school: 'The University of Texas at Dallas',
  degree: 'B.S. Computer Science',
  grad: 'Expected May 2028',
  location: 'Richardson, TX',
  github: 'https://github.com/Keen2640',
  linkedin: 'https://www.linkedin.com/in/aniketh-sriramoju-75b46528b',
  // Shown only once Aniketh OKs putting it on the public site. Set to the address to turn it on.
  email: null as string | null,
  // Public copy: no phone number or address. File name is what recruiters see after downloading.
  resume: `${import.meta.env.BASE_URL}Aniketh_Sriramoju_Resume.pdf`,
}

export type Metric = { value: string; label: string; detail?: string }

export type Project = {
  id: string
  name: string
  kicker: string
  period: string
  summary: string
  points: string[]
  metrics: Metric[]
  stack: string[]
  links: { label: string; href: string }[]
}

export const nextrun: Project = {
  id: 'nextrun',
  name: 'NextRun',
  kicker: 'Basketball computer vision · AIS at UT Dallas',
  period: 'Aug 2026 – now',
  summary:
    'Point a phone at a pickup game and get the box score. NextRun runs three YOLO26 models (players, ball + rim, court) and turns what they see into shots, makes, 3s, assists and rebounds per player.',
  points: [
    'Connected the team\'s three models (players, ball + rim, court) to a React Native app through a FastAPI inference backend, with player profiles, leaderboards and challenges.',
    'Stopped players from being split into duplicate tracks: a person re-identification model (OSNet) now checks short gaps before two tracks are joined, so each player shows up once in the stats.',
    'Added live on-phone detection, with ball tracking through shots and live basket counting.',
  ],
  metrics: [
    { value: '95%', label: 'of shots caught', detail: '543 labelled NBA clips, zero false shots' },
    { value: '79%', label: 'of clips with points exactly right', detail: 'same 543-clip test' },
    { value: '51→7%', label: 'missed-ball rate', detail: 'new ball model vs. the original, 8 test sets' },
    { value: '0.3 ft', label: 'median court-mapping error', detail: '159 real frames, 99% usable' },
    { value: '2,045→434', label: 'track IDs for 150 players', detail: 'SportsMOT basketball val' },
  ],
  stack: ['YOLO26', 'PyTorch', 'OpenCV', 'BoT-SORT', 'OSNet re-ID', 'FastAPI', 'React Native'],
  links: [
    { label: 'Case study', href: `${import.meta.env.BASE_URL}projects/nextrun/` },
    { label: 'Code', href: 'https://github.com/aisutd/nextrun' },
  ],
}

export const projects: Project[] = [
  {
    id: 'splatcore',
    name: 'splatcore',
    kicker: '3D reconstruction from scratch · C++20',
    period: 'Dec 2026 – now',
    summary:
      'A differentiable 3D Gaussian Splatting renderer and trainer written from scratch in C++20, with no autograd or GPU libraries. It turns 48 images into a 3D scene, starting from random noise, then predicts the image and the depth from camera angles it never trained on.',
    points: [
      'Derived the whole backward pass by hand: compositing, the 2D conic, the projection Jacobian, the 3D covariance and the quaternion. Every gradient matches central finite differences to about 3e-8 relative error.',
      'Tile-based rasterizer (16 by 16 tiles, depth-sorted, early stop) on my own thread pool: a full training step takes 14 ms on 8 CPU threads, and the 100k-Gaussian benchmark runs 3.9x faster on 8 threads than on 1.',
      'On 8 held-out cameras: 30.3 dB PSNR and 0.99% depth error, with depth learned from color images alone. The ground truth is a procedural scene for now; a structure-from-motion front end for real photos and a Metal GPU port are next.',
    ],
    metrics: [
      { value: '30.3 dB', label: 'on views it never saw' },
      { value: '98.2%', label: 'of pixels within 5% depth' },
    ],
    stack: ['C++20', 'WebGL2', 'GitHub Actions'],
    links: [
      { label: 'Live demo', href: 'https://keen2640.github.io/splatcore/' },
      { label: 'Code', href: 'https://github.com/Keen2640/splatcore' },
    ],
  },
  {
    id: 'llm-engine',
    name: 'llm-engine',
    kicker: 'LLM inference engine from scratch · C++17',
    period: 'Dec 2026 – now',
    summary:
      'An inference engine for open language models written from scratch in C++17, with no ML frameworks. It loads GGUF model files, tokenizes text and runs Qwen2.5-0.5B-Instruct on the CPU with a KV cache and greedy decoding, and it matches an independent reference layer by layer on the real weights.',
    points: [
      'Checked against an independent float64 reference on the real Qwen2.5-0.5B weights: worst relative error 2.9e-5 across all 24 layers on five prompts, every greedy token identical. The tokenizer matches Hugging Face on 2,671 texts.',
      'Fast on a CPU: AVX2 and NEON matmuls (3.4x faster decoding on x86), then 8- and 4-bit weights in llama.cpp\'s Q8_0 / Q4_0 formats, bit-exact with its quantizer: 501 / 265 MiB instead of 1,885 and 2.5x / 2.9x faster decoding, at +0.3% / +19% perplexity on real text.',
      'Memory-mapped GGUF reader that treats model files as untrusted input, with overflow-checked arithmetic. CI builds and tests on x86 and ARM with GCC and Clang, under AddressSanitizer and UBSan. Next: threads and benchmarks against llama.cpp.',
    ],
    metrics: [
      { value: '24/24', label: 'layers match the reference' },
      { value: '3.8x', label: 'smaller weights at 8 bits, +0.3% perplexity' },
    ],
    stack: ['C++17', 'CMake', 'GGUF', 'NumPy (tests)', 'GitHub Actions'],
    links: [{ label: 'Code', href: 'https://github.com/Keen2640/llm-engine' }],
  },
  {
    id: 'ember-gs',
    name: 'ember-gs',
    kicker: 'EV charging optimizer · real Tesla, real grid prices',
    period: 'Nov 2026 – now',
    summary:
      'Plans when a real Tesla should charge on Texas (ERCOT) prices, with a Fleet API integration built so a bug can only ever touch charging.',
    points: [
      'Backtested over 364 nights of 2025: the day-ahead plan cost 8.5% less than off-peak charging and 56% less than charging at plug-in.',
      'Trained a gradient-boosted price forecaster on 2024 and tested it once on 2025. It beat the day-ahead plan by only 0.2 points: for one car, the market forecast is hard to beat.',
      'Tesla Fleet API (app approved by Tesla) with signed commands, a 4-command allowlist, dry-run by default and a monthly API-call budget.',
    ],
    metrics: [
      { value: '8.5%', label: 'cheaper than off-peak' },
      { value: '364', label: 'nights backtested' },
    ],
    stack: ['Python', 'scikit-learn', 'AWS', 'PostGIS', 'Tesla Fleet API'],
    links: [
      { label: 'Case study', href: `${import.meta.env.BASE_URL}projects/ember-gs/` },
      { label: 'Code', href: 'https://github.com/Keen2640/ember-gs' },
    ],
  },
  {
    id: 'jobfit',
    name: 'JobFit',
    kicker: 'Job-posting classifier + resume ranker',
    period: 'Oct 2026',
    summary:
      'A 16-class skill classifier over LinkedIn postings, served next to a resume-to-posting ranker from one Dockerized API.',
    points: [
      'Trained on 40,914 labelled postings (from 123,842 in PostgreSQL): XGBoost reached 87% accuracy and 0.76 macro-F1, beating a TF-IDF logistic regression baseline (86%, 0.75) on a stratified 70/15/15 split.',
      'Cut a key PostgreSQL query from 24.4 ms to 7.2 ms with an index; wrote the load pipeline and the SQL analysis.',
      '/predict and /rank served from FastAPI in Docker at 7.7 ms median latency (8.4 ms p95).',
    ],
    metrics: [
      { value: '24.4→7.2 ms', label: 'key query' },
      { value: '87%', label: 'accuracy, 16 classes' },
    ],
    stack: ['Python', 'PostgreSQL', 'XGBoost', 'FastAPI', 'Docker'],
    links: [{ label: 'Code', href: 'https://github.com/Keen2640/jobfit' }],
  },
  {
    id: 'epics',
    name: 'EPICS platform',
    kicker: 'Team operations platform · EPICS at UT Dallas',
    period: 'Aug 2026 – now',
    summary:
      'Replaced spreadsheet tracking for a 50-person team with one app for projects, tasks and attendance.',
    points: [
      'Shipped as Lead Software Developer on React Native, Node.js and Firebase.',
      'Merged 4 separate workflows into one dashboard with role-based access and auditable hour tracking, so leadership sees progress in real time.',
      'Researching skill-based tiebreaking (cosine similarity vs. LLM matching) for a team-formation tool.',
    ],
    metrics: [
      { value: '50', label: 'members off spreadsheets' },
      { value: '4→1', label: 'workflows merged' },
    ],
    stack: ['React Native', 'Node.js', 'Firebase'],
    links: [],
  },
  {
    id: 'aios',
    name: 'AIOS',
    kicker: 'LLM agent runtime',
    period: 'Jun – Aug 2026',
    summary:
      'Turns plain-English requests into schema-validated JSON actions, run through a pluggable 4-tool router.',
    points: [
      'Every action is checked against a JSON Schema before it runs; risky actions wait for the user to confirm.',
      'Commands run as timed subprocesses (never eval), and every action is logged, so the agent cannot run anything unchecked.',
    ],
    metrics: [
      { value: '4', label: 'pluggable tools' },
      { value: 'y/N', label: 'approval before risky actions run' },
    ],
    stack: ['Python', 'Gemini 2.5 Flash', 'JSON Schema'],
    links: [{ label: 'Code', href: 'https://github.com/Keen2640/AIOS' }],
  },
]

export type Role = {
  title: string
  org: string
  where: string
  period: string
  points: string[]
}

export const experience: Role[] = [
  {
    title: 'Computer Vision Lead (NextRun)',
    org: 'AIS Club at UT Dallas',
    where: 'Richardson, TX',
    period: 'Aug 2026 – Present',
    points: [
      'Lead the student team building NextRun\'s computer vision pipeline in PyTorch and OpenCV.',
      'Connected the team\'s three models to a React Native app through a FastAPI backend, with player profiles, leaderboards and challenges.',
      'Added OSNet re-identification to stop duplicate player tracks, and live on-phone detection with ball tracking and basket counting.',
    ],
  },
  {
    title: 'Lead Software Developer',
    org: 'EPICS at UT Dallas',
    where: 'Richardson, TX',
    period: 'Aug 2026 – Present',
    points: [
      'Shipped a React Native, Node.js and Firebase platform that replaced manual spreadsheet tracking for 50 team members.',
      'Merged 4 workflows into one dashboard with role-based access and auditable hour tracking.',
      'Researching cosine-similarity vs. LLM matching for skill-based team assignments.',
    ],
  },
  {
    title: 'Software Development Intern',
    org: 'Artisto AI',
    where: 'Remote',
    period: 'May 2024 – Aug 2024',
    points: [
      'Shipped responsive front-end features (HTML, CSS, JavaScript) for an AI art-generation platform used by external customers, working with a cross-functional product team.',
      'Traced a mobile layout overlap to a broken CSS margin with Chrome DevTools; wrote a 3-page PRD, AI guardrail rules and a bug-report template.',
    ],
  },
]

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'SQL (PostgreSQL)', 'TypeScript', 'JavaScript', 'C/C++', 'Java'] },
  {
    group: 'ML & data',
    items: ['PyTorch', 'TensorFlow / TFLite', 'scikit-learn', 'XGBoost', 'OpenCV', 'Gemini API', 'Model evaluation', 'Quantization'],
  },
  {
    group: 'Building & shipping',
    items: ['FastAPI', 'React Native', 'Node.js', 'Firebase', 'Docker', 'AWS', 'Git', 'Linux', 'HTML / CSS'],
  },
  {
    group: 'Concepts',
    items: ['Computer vision', 'REST APIs', 'ETL / data pipelines', 'SQL query optimization', 'Model training & evaluation', 'Cloud infrastructure'],
  },
]

export const coursework = [
  'Machine Learning',
  'Probability & Statistics',
  'Linear Algebra',
  'Data Structures & Algorithms',
  'Discrete Math',
]

// "How I measure": three habits, each backed by a page that shows it. Sources: the NextRun case study's
// eval explorer (543 held-out clips), the ember-gs case study (364 nights, the 0.2-point forecaster
// result) and llm-engine's results/ files (the layer-by-layer reference check).
export const measures = [
  {
    kicker: 'Held-out test sets',
    value: '543',
    unit: 'clips it never trained on',
    text: 'NextRun is scored end to end on labelled NBA clips, event by event, and the page shows the ones it still gets wrong.',
    link: { label: 'Explore the eval', href: `${import.meta.env.BASE_URL}projects/nextrun/` },
  },
  {
    kicker: 'Honest baselines',
    value: '364',
    unit: 'real nights, 4 strategies',
    text: 'ember-gs runs every charging strategy on every night of 2025. My ML forecaster beat the market plan by only 0.2 points, and the case study says so.',
    link: { label: 'See every night', href: `${import.meta.env.BASE_URL}projects/ember-gs/` },
  },
  {
    kicker: 'Reproducible numbers',
    value: '24/24',
    unit: 'layers match a float64 reference',
    text: 'Every llm-engine number is committed with the command that produced it, and the engine is checked layer by layer against an independent reference.',
    link: { label: 'Read the results', href: 'https://github.com/Keen2640/llm-engine/tree/main/results' },
  },
]
