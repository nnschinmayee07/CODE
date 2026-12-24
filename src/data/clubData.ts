// Single source of truth for CODE CLUB // MLRIT content & replaceable assets.
// Drop the official logo image into: d:\code\public\assets\logo.png (or logo.svg)
// and update LOGO_SRC below if using a different filename.

export const BRAND = {
  name: 'CODE CLUB',
  campus: 'MLRIT',
  fullName: 'CODE CLUB // MLRIT',
  tagline: 'Where curiosity compiles into reality.',
  subTagline:
    'The student-driven engineering, algorithms, AI, systems, and creative coding collective at MLR Institute of Technology, Hyderabad.',
  // Official logo path — drop your supplied file in public/assets/logo.png or update here.
  logoCandidates: ['/assets/logo.svg', '/assets/logo.png', '/assets/logo.webp'],
  location: 'MLRIT, Dundigal Police Station Road, Hyderabad - 500043, Telangana, India',
  roomLabel: 'ROOM // CC-LAB-01',
  email: 'codeclub@mlrit.ac.in',
  socials: [
    { label: 'GitHub', handle: '@codeclub-mlrit', href: 'https://github.com/' },
    { label: 'Instagram', handle: '@codeclub.mlrit', href: 'https://instagram.com/' },
    { label: 'LinkedIn', handle: 'Code Club MLRIT', href: 'https://linkedin.com/' },
    { label: 'X / Twitter', handle: '@codeclubmlrit', href: 'https://x.com/' },
  ],
  joinUrl: '#contact',
};

export const STORY_LINES = [
  '> ESTABLISHING SECURE LINK TO MLRIT_NODE_01 ...',
  '> LOCATION: CODE CLUB LAB // DUNDIGAL SECTOR',
  '> "Every great build begins in a quiet room, behind a single glowing terminal."',
  '> STEP INSIDE. LOCATE THE DESK. BOOT THE MACHINE.',
];

export interface VerticalItem {
  number: string;
  code: string;
  title: string;
  description: string;
  tags: string[];
}

export const VERTICALS: VerticalItem[] = [
  {
    number: '01.',
    code: 'BUILD_FAST',
    title: 'Hackathons',
    description:
      'High-intensity 24 to 36 hour build sprints where cross-functional student teams architect, ship, and pitch working prototypes under real-world pressure.',
    tags: ['24H SPRINTS', 'PROTOTYPING', 'PITCHING', 'MENTORSHIP'],
  },
  {
    number: '02.',
    code: 'SOLVE_SHARP',
    title: 'Coding Contests',
    description:
      'Weekly algorithmic rounds, DSA ladders, and campus-wide competitive programming leagues engineered to sharpen problem-solving speed and clarity.',
    tags: ['DSA', 'ICPC PREP', 'OPTIMIZATION', 'LEADERBOARDS'],
  },
  {
    number: '03.',
    code: 'SHIP_REAL',
    title: 'Projects & Open Source',
    description:
      'Long-term student-built tools, AI pipelines, full-stack platforms, WebGL experiments, and campus infrastructure deployed for real users.',
    tags: ['FULL-STACK', 'AI / ML', 'WEBGL', 'OSS'],
  },
  {
    number: '04.',
    code: 'PASS_ON',
    title: 'Peer Tech Sessions',
    description:
      'Hands-on workshops and lab walkthroughs led by builders for builders — covering systems design, Git workflows, cloud deployment, and creative code.',
    tags: ['HANDS-ON', 'SYSTEMS', 'CLOUD', 'DESIGN CODE'],
  },
];

export type EventCategory = 'ALL' | 'UPCOMING' | 'FLAGSHIP' | 'WORKSHOP';

export interface ClubEvent {
  id: string;
  index: string;
  title: string;
  date: string;
  category: Exclude<EventCategory, 'ALL'>;
  venue: string;
  summary: string;
  tracks: string[];
  status: string;
}

export const EVENTS: ClubEvent[] = [
  {
    id: 'kernel-rush',
    index: 'E-01',
    title: 'KERNEL RUSH // 36H HACKATHON',
    date: 'MAR 2027',
    category: 'UPCOMING',
    venue: 'MLRIT Main Auditorium',
    summary:
      'Flagship campus-wide build marathon challenging squads to ship AI agents, developer tools, creative web apps, and embedded hacks from scratch.',
    tracks: ['AI SYSTEMS', 'OPEN WEB', 'SECURITY', 'GAME & 3D'],
    status: 'REGISTRATIONS SOON',
  },
  {
    id: 'bitcraft',
    index: 'E-02',
    title: 'BITCRAFT // DSA SHOWDOWN',
    date: 'FEB 2027',
    category: 'UPCOMING',
    venue: 'CC-LAB-01 & Online',
    summary:
      'Timed algorithmic duel featuring graded problem sets from warm-up graphs to dynamic programming tie-breakers.',
    tracks: ['C++', 'PYTHON', 'JAVA', 'RUST'],
    status: 'UPCOMING',
  },
  {
    id: 'shader-lab',
    index: 'E-03',
    title: 'SHADER & THREE.JS LAB',
    date: 'JAN 2027',
    category: 'WORKSHOP',
    venue: 'Innovation Block 204',
    summary:
      'Interactive weekend workshop exploring WebGL pipelines, Three.js rooms, custom post-processing, and motion physics in the browser.',
    tracks: ['THREE.JS', 'GLSL', 'MOTION'],
    status: 'WORKSHOP',
  },
  {
    id: 'runtime-zero',
    index: 'E-04',
    title: 'RUNTIME ZERO // FLAGSHIP SUMMIT',
    date: 'NOV 2026',
    category: 'FLAGSHIP',
    venue: 'MLRIT Seminar Complex',
    summary:
      'Annual builder showcase uniting student demos, alumni engineering talks, live code teardowns, and lightning pitches.',
    tracks: ['DEMOS', 'KEYNOTES', 'NETWORKING'],
    status: 'ARCHIVE',
  },
  {
    id: 'git-ops-night',
    index: 'E-05',
    title: 'GIT, LINUX & DEPLOY NIGHT',
    date: 'OCT 2026',
    category: 'WORKSHOP',
    venue: 'CC-LAB-01',
    summary:
      'Zero-slide terminal bootcamp covering branching strategies, Docker containers, CI checks, and shipping live apps before midnight.',
    tracks: ['LINUX', 'GIT', 'DOCKER'],
    status: 'ARCHIVE',
  },
  {
    id: 'synth-sprint',
    index: 'E-06',
    title: 'SYNTH SPRINT // AI BUILD DAY',
    date: 'SEP 2026',
    category: 'FLAGSHIP',
    venue: 'Maker Space, MLRIT',
    summary:
      'Full-day applied machine learning sprint focused on practical multimodal workflows, evaluation harnesses, and live demos.',
    tracks: ['LLMS', 'VISION', 'EVALS'],
    status: 'ARCHIVE',
  },
];

export const TECH_ROW_ONE = [
  'TYPESCRIPT',
  'PYTHON',
  'REACT',
  'THREE.JS',
  'RUST',
  'NODE.JS',
  'NEXT.JS',
  'WEBGL',
];

export const TECH_ROW_TWO = [
  'DOCKER',
  'LINUX',
  'POSTGRES',
  'TENSORFLOW',
  'C++',
  'GIT',
  'KUBERNETES',
  'FIGMA',
];

export const STATS = [
  { value: '450+', label: 'ACTIVE BUILDERS' },
  { value: '28+', label: 'EVENTS HOSTED' },
  { value: '60+', label: 'SHIPPED PROJECTS' },
  { value: '04', label: 'CORE DOMAINS' },
];

export interface TeamMember {
  index: string;
  name: string;
  role: string;
  domain: string;
  tag: string;
}

// Editable roster slots — replace with official council names & photos once provided.
export const TEAM_MEMBERS: TeamMember[] = [
  { index: '01', name: 'COUNCIL LEAD', role: 'President', domain: 'LEADERSHIP', tag: '[ SYS_ARCH ]' },
  { index: '02', name: 'TECH LEAD', role: 'Vice President', domain: 'ENGINEERING', tag: '[ FULL_STACK ]' },
  { index: '03', name: 'DSA COORDINATOR', role: 'Competitive Lead', domain: 'ALGORITHMS', tag: '[ CPP_CORE ]' },
  { index: '04', name: 'AI / ML LEAD', role: 'Research Coordinator', domain: 'AI / ML', tag: '[ NEURAL_OPS ]' },
  { index: '05', name: 'DESIGN & MOTION LEAD', role: 'Creative Director', domain: 'DESIGN', tag: '[ WEBGL_UI ]' },
  { index: '06', name: 'EVENTS COORDINATOR', role: 'Operations Lead', domain: 'COMMUNITY', tag: '[ OPS_CTRL ]' },
];

export interface GalleryPlate {
  id: string;
  code: string;
  title: string;
  caption: string;
  aspect: 'wide' | 'tall' | 'square';
  glyph: string;
}

// High-craft visual plates marking official photo drop-in slots.
export const GALLERY_PLATES: GalleryPlate[] = [
  {
    id: 'g1',
    code: 'IMG_001',
    title: 'HACKATHON FLOOR // 02:40 AM',
    caption: 'Teams deep in debugging mode during our flagship overnight sprint.',
    aspect: 'wide',
    glyph: '01 // BUILD',
  },
  {
    id: 'g2',
    code: 'IMG_002',
    title: 'CC-LAB-01 // WORKBENCH',
    caption: 'Late-evening peer code review and architecture sketching session.',
    aspect: 'tall',
    glyph: '02 // LAB',
  },
  {
    id: 'g3',
    code: 'IMG_003',
    title: 'KEYNOTE & DEMO STAGE',
    caption: 'Finalist squads presenting live production builds to judges and alumni.',
    aspect: 'square',
    glyph: '03 // DEMO',
  },
  {
    id: 'g4',
    code: 'IMG_004',
    title: 'TERMINAL BOOTCAMP',
    caption: 'First-year cohort shipping their inaugural GitHub pull requests.',
    aspect: 'square',
    glyph: '04 // SHIP',
  },
  {
    id: 'g5',
    code: 'IMG_005',
    title: 'DESIGN + WEBGL JAM',
    caption: 'Exploring 3D spatial interfaces, shaders, and interactive storytelling.',
    aspect: 'wide',
    glyph: '05 // MOTION',
  },
];
