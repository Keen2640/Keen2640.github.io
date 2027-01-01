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
  stack: string[]
  links: { label: string; href: string }[]
}

export const nextrun: Project & { metrics: Metric[] } = {
  id: 'nextrun',
  name: 'NextRun',
  kicker: 'Basketball computer vision, with the AIS club at UT Dallas',
  period: 'Aug 2026 – now',
  summary: 'Film a pickup game on a phone and get the box score. Three YOLO26 models find the players, the ball and rim, and the court. The rest of the pipeline turns that into shots, makes, 3s, assists and rebounds for each player.',
  points: [
    "I connected the team's three models to a React Native app through a FastAPI backend, with player profiles, leaderboards and challenges.",
    'The tracker kept splitting one player into several, so the same person showed up more than once in the stats. Now a person re-identification model (OSNet) checks short gaps before two tracks are joined.',
    'The phone can also detect live: it follows the ball through a shot and counts baskets as they happen.',
  ],
  metrics: [
    { value: '95%', label: 'of shots caught', detail: '543 labelled NBA clips' },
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
    kicker: '3D reconstruction in C++20',
    period: 'Dec 2026 – now',
    summary: 'Give it 48 pictures of a scene and it learns the scene in 3D, starting from 8,000 random blobs. It is a Gaussian Splatting renderer and trainer written from scratch, with no autograd or GPU libraries.',
    points: [
      "The gradients are hand-derived, from the final pixel back to each blob's rotation. They match finite differences to about 3e-8.",
      'A training step takes 14 ms on 8 CPU threads, so the full run takes about 42 seconds.',
      'On 8 camera angles it never trained on, it scores 30.3 dB PSNR and gets 98.2% of pixels within 5% of the true depth.',
      'So far it has only been tested on a scene I generated. Real photos are next.',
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
    kicker: 'Language model inference in C++17',
    period: 'Dec 2026 – now',
    summary: 'Runs Qwen2.5-0.5B-Instruct on a CPU with no ML frameworks: it reads the model file, tokenizes the text and generates the reply.',
    points: [
      'All 24 layers match a separate float64 reference on the real weights, with a worst relative error of 2.9e-5. The tokenizer matches Hugging Face on 2,671 texts.',
      'AVX2 and NEON kernels made decoding 3.4x faster on x86. 8-bit weights then made it another 2.5x faster and 3.8x smaller, for 0.3% higher perplexity.',
      'Model files are treated as untrusted input, and CI runs the tests on x86 and ARM with sanitizers on.',
      "I haven't compared its speed with llama.cpp yet. That is next.",
    ],
    stack: ['C++17', 'CMake', 'GGUF', 'NumPy (tests)', 'GitHub Actions'],
    links: [{ label: 'Code', href: 'https://github.com/Keen2640/llm-engine' }],
  },
  {
    id: 'ember-gs',
    name: 'ember-gs',
    kicker: 'Charging planner for a real Tesla',
    period: 'Nov 2026 – now',
    summary: 'Decides when a Tesla should charge using real Texas electricity prices. The chart shows the bigger question it led to: what happens when a million cars all pick the same cheap hours?',
    points: [
      'Over 364 nights of 2025, the plan cost 8.5% less than off-peak charging and 56% less than charging at plug-in.',
      'I also trained a price forecaster. It beat the day-ahead market prices by only 0.2 points, so for one car the market is hard to beat.',
      "It talks to the car through Tesla's Fleet API (app approved by Tesla). It can only send four charging commands, and it does a dry run unless told otherwise.",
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
    kicker: 'Job-posting classifier and resume ranker',
    period: 'Oct 2026',
    summary: 'Sorts LinkedIn postings into 16 skill categories and ranks postings against a resume, from one API.',
    points: [
      'Trained on 40,914 labelled postings. XGBoost reached 87% accuracy, one point better than a plain logistic regression.',
      'An index cut the main PostgreSQL query from 24.4 ms to 7.2 ms.',
      'The API answers in 7.7 ms at the median, in Docker.',
    ],
    stack: ['Python', 'PostgreSQL', 'XGBoost', 'FastAPI', 'Docker'],
    links: [{ label: 'Code', href: 'https://github.com/Keen2640/jobfit' }],
  },
  {
    id: 'epics',
    name: 'EPICS platform',
    kicker: 'Team operations app, EPICS at UT Dallas',
    period: 'Aug 2026 – now',
    summary: 'One app for projects, tasks and attendance, used by a 50-person team in place of spreadsheets.',
    points: [
      'Brings four separate workflows into one dashboard, with role-based access and hour tracking that can be audited.',
      "I'm now looking at how to match people to teams by skill, comparing cosine similarity with an LLM.",
    ],
    stack: ['React Native', 'Node.js', 'Firebase'],
    links: [],
  },
  {
    id: 'aios',
    name: 'AIOS',
    kicker: 'LLM agent that runs commands on your computer',
    period: 'Jun – Aug 2026',
    summary: 'You type a request in plain English, and it turns it into an action one of its four tools can run.',
    points: [
      'Every action is checked against a JSON Schema first, and anything risky waits for you to say yes.',
      'Commands run as separate processes with a time limit, and every action is logged.',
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
    title: 'Computer Vision Lead, NextRun',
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
    org: 'Aristo AI',
    where: 'Remote',
    period: 'May 2024 – Aug 2024',
    points: [
      'Shipped responsive front-end features (HTML, CSS, JavaScript) for an AI art-generation platform used by external customers, working with a cross-functional product team.',
      'Traced a mobile layout overlap to a broken CSS margin with Chrome DevTools; wrote a 3-page PRD, AI guardrail rules and a bug-report template.',
    ],
  },
]

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'SQL', 'TypeScript', 'JavaScript', 'C/C++', 'Java'] },
  {
    group: 'ML and data',
    items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'XGBoost', 'OpenCV', 'Gemini API', 'model evaluation', 'quantization'],
  },
  {
    group: 'Apps and tools',
    items: ['FastAPI', 'React Native', 'Node.js', 'Firebase', 'Docker', 'AWS', 'Git', 'Linux', 'HTML and CSS'],
  },
]

export const coursework = [
  'Machine Learning',
  'Probability and Statistics',
  'Linear Algebra',
  'Data Structures and Algorithms',
  'Discrete Math',
]
