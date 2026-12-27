// Content and design data for the final CODE Club website view.
// The layout, section order and type system replicate https://mlritcie.in/
// (MLRIT CIE home page); all copy and branding are for CODE CLUB // MLRIT.
// Colours use only the CODE palette: #66FF00, #000000, #FFFFFF.
import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Calendar,
  Code2,
  Cpu,
  Handshake,
  Lightbulb,
  Mic,
  Monitor,
  PenLine,
  Printer,
  Rocket,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';

export interface CieLink {
  label: string;
  href: string;
  external?: boolean;
}

// Every nav item scrolls to a section on this page.
export const CIE_NAV: CieLink[] = [
  { label: 'Home', href: '#top' },
  { label: 'About', href: '#about' },
  { label: 'Verticals', href: '#verticals' },
  { label: 'Journey', href: '#journey' },
  { label: 'Programs', href: '#programs' },
  { label: 'Facilities', href: '#facilities' },
  { label: 'Contact', href: '#contact' },
];

export interface CieStat {
  value: number;
  label: string;
  color: string;
  icon: LucideIcon;
}

export const CIE_STATS: CieStat[] = [
  { value: 450, label: 'Active Builders', color: '#66FF00', icon: Users },
  { value: 28, label: 'Events Hosted', color: '#66FF00', icon: Trophy },
  { value: 60, label: 'Projects Shipped', color: '#66FF00', icon: Rocket },
  { value: 4, label: 'Core Verticals', color: '#66FF00', icon: TrendingUp },
];

export interface CieCard {
  title: string;
  description: string;
  color: string;
  icon: LucideIcon;
}

export const CIE_ECOSYSTEM: CieCard[] = [
  {
    title: 'Hackathons',
    description:
      'High-intensity 24 to 36 hour build sprints where student teams design, build, and pitch working prototypes under real-world pressure.',
    color: '#66FF00',
    icon: Zap,
  },
  {
    title: 'Coding Contests',
    description:
      'Weekly algorithmic rounds, DSA ladders, and campus-wide competitive programming contests that sharpen problem-solving speed and clarity.',
    color: '#66FF00',
    icon: Trophy,
  },
  {
    title: 'Projects & Open Source',
    description:
      'Long-term student-built tools, AI pipelines, full-stack platforms, WebGL experiments, and campus projects used by real people.',
    color: '#66FF00',
    icon: Code2,
  },
  {
    title: 'Peer Tech Sessions',
    description:
      'Hands-on workshops and lab walkthroughs led by builders for builders — covering systems, Git workflows, cloud deployment, and creative code.',
    color: '#66FF00',
    icon: BookOpen,
  },
];

export interface CieStep {
  number: string;
  title: string;
  description: string;
  color: string;
  icon: LucideIcon;
}

export const CIE_STEPS: CieStep[] = [
  {
    number: '01',
    title: 'Learn',
    description: 'Explore languages, tools, and ideas in hands-on peer sessions',
    color: '#66FF00',
    icon: Lightbulb,
  },
  {
    number: '02',
    title: 'Build',
    description: 'Turn what you learn into small, working projects with your team',
    color: '#66FF00',
    icon: PenLine,
  },
  {
    number: '03',
    title: 'Compete',
    description: 'Test your skills in coding contests, hackathons, and timed rounds',
    color: '#66FF00',
    icon: Trophy,
  },
  {
    number: '04',
    title: 'Ship',
    description: 'Publish real work — open-source repos, live demos, and products',
    color: '#66FF00',
    icon: Rocket,
  },
  {
    number: '05',
    title: 'Lead',
    description: 'Mentor new members and run your own vertical, event, or project',
    color: '#66FF00',
    icon: Users,
  },
];

export interface CieProgram {
  title: string;
  tag: string;
  description: string;
  color: string;
  icon: LucideIcon;
}

export const CIE_PROGRAMS: CieProgram[] = [
  {
    title: 'Kernel Rush',
    tag: 'Hackathon',
    description:
      'Our flagship 36-hour campus build marathon where squads ship AI agents, developer tools, creative web apps, and embedded hacks from scratch.',
    color: '#66FF00',
    icon: Zap,
  },
  {
    title: 'BitCraft',
    tag: 'Contest',
    description:
      'A timed algorithmic showdown with graded problem sets — from warm-up graphs to dynamic-programming tie-breakers.',
    color: '#66FF00',
    icon: Trophy,
  },
  {
    title: 'Shader & Three.js Lab',
    tag: 'Workshop',
    description:
      'A weekend workshop on WebGL pipelines, Three.js scenes, custom shaders, and interactive motion in the browser.',
    color: '#66FF00',
    icon: BookOpen,
  },
  {
    title: 'Runtime Zero',
    tag: 'Summit',
    description:
      'Our annual builder showcase with student demos, alumni talks, live code teardowns, and lightning pitches.',
    color: '#66FF00',
    icon: Mic,
  },
];

export interface CieFacility {
  title: string;
  description: string;
  icon: LucideIcon;
}

export const CIE_FACILITIES: CieFacility[] = [
  {
    title: 'CC-LAB-01 Coding Lab',
    description:
      'Our dedicated lab with high-performance workstations for development, design, and late-night build sessions.',
    icon: Monitor,
  },
  {
    title: 'Peer Mentorship',
    description:
      'Seniors and alumni guide you through code reviews, project ideas, interview prep, and career paths.',
    icon: Handshake,
  },
  {
    title: 'Open-Source Hub',
    description:
      'Shared repositories, starter templates, and team projects where every member can contribute from day one.',
    icon: Code2,
  },
  {
    title: 'Contest Practice',
    description:
      'Curated DSA ladders, weekly contests, and ICPC-style practice rounds to sharpen your problem solving.',
    icon: Cpu,
  },
  {
    title: 'Maker Space',
    description:
      'Hardware benches with microcontrollers, sensors, and soldering tools for IoT and embedded builds.',
    icon: Printer,
  },
  {
    title: 'Event Auditorium',
    description:
      'A 300-seat venue with full AV and live-streaming setup for hackathons, summits, and demo days.',
    icon: Calendar,
  },
];

export const CLUB = {
  name: 'CODE CLUB // MLRIT',
  wordmark: 'CODE',
  tagline: 'Where curiosity compiles into reality.',
  email: 'codeclub@mlrit.ac.in',
  address: 'MLRIT, Dundigal Police Station Road,\nHyderabad, Telangana 500043',
  joinHref: 'mailto:codeclub@mlrit.ac.in',
};

export const CIE_FOOTER_SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/' },
  { label: 'Instagram', href: 'https://instagram.com/' },
  { label: 'LinkedIn', href: 'https://linkedin.com/' },
  { label: 'X / Twitter', href: 'https://x.com/' },
];
