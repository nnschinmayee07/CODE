// Content and design data mirrored from https://mlritcie.in/ (home page).
// The final website view replicates the MLRIT CIE — Centre for Innovation &
// Entrepreneurship site: same sections, copy, colours and type system.
import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Calendar,
  Handshake,
  Layers,
  Lightbulb,
  MessageSquare,
  Mic,
  PenLine,
  Printer,
  Rocket,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';

export const CIE_SITE = 'https://mlritcie.in';

export interface CieLink {
  label: string;
  href: string;
  external?: boolean;
}

export const CIE_NAV: CieLink[] = [
  { label: 'Home', href: '#top' },
  { label: 'About', href: '#about' },
  { label: 'Verticals', href: '#verticals' },
  { label: 'Council', href: `${CIE_SITE}/council`, external: true },
  { label: 'Events', href: `${CIE_SITE}/events`, external: true },
  { label: 'Alumni', href: `${CIE_SITE}/alumni`, external: true },
  { label: 'Gallery', href: `${CIE_SITE}/gallery`, external: true },
  { label: 'Contact', href: '#contact' },
];

export interface CieStat {
  value: number;
  label: string;
  color: string;
  icon: LucideIcon;
}

export const CIE_STATS: CieStat[] = [
  { value: 733, label: 'Students Engaged', color: '#2563EB', icon: Users },
  { value: 11, label: 'Events Hosted', color: '#EA580C', icon: Trophy },
  { value: 36, label: 'Projects Launched', color: '#9333EA', icon: Rocket },
  { value: 6, label: 'Startup Initiatives', color: '#16A34A', icon: TrendingUp },
];

export interface CieCard {
  title: string;
  description: string;
  color: string;
  icon: LucideIcon;
}

export const CIE_ECOSYSTEM: CieCard[] = [
  {
    title: 'Skill Workshops',
    description:
      'Domain-specific, hands-on workshops in tech, design, and business — run by industry experts and CIE teams across five active verticals.',
    color: '#CA8A04',
    icon: Lightbulb,
  },
  {
    title: 'Competitive Events',
    description:
      'Brand challenges, business competitions, and hackathons that reward real problem-solving, creativity, and execution under pressure.',
    color: '#DC2626',
    icon: Trophy,
  },
  {
    title: 'Summits & Networking',
    description:
      'Multi-day entrepreneurship summits with guest speakers, investor panels, and startup showcases — open to all MLRIT students.',
    color: '#0891B2',
    icon: Mic,
  },
  {
    title: 'Mentorship & Incubation',
    description:
      'One-on-one guidance from alumni, industry experts, and faculty — from idea-stage to launch-ready, backed by IIC and CIE.',
    color: '#9333EA',
    icon: Handshake,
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
    title: 'Ideate',
    description: 'Explore problems, brainstorm solutions, and validate your idea',
    color: '#CA8A04',
    icon: Lightbulb,
  },
  {
    number: '02',
    title: 'Build',
    description: 'Turn your idea into a prototype or MVP with expert guidance',
    color: '#2563EB',
    icon: PenLine,
  },
  {
    number: '03',
    title: 'Test & Validate',
    description: 'Gather user feedback, iterate, and refine your solution',
    color: '#9333EA',
    icon: MessageSquare,
  },
  {
    number: '04',
    title: 'Launch',
    description:
      'Take your product to market with the support, resources, and network to grow',
    color: '#EA580C',
    icon: Rocket,
  },
  {
    number: '05',
    title: 'Scale',
    description: 'Build traction, access opportunities, and grow your venture sustainably',
    color: '#0891B2',
    icon: TrendingUp,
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
    title: 'Workshop Carnivals',
    tag: 'Workshops',
    description:
      'Multi-day, multi-domain skill workshops covering UI/UX, IoT, WordPress, and more — hands-on learning that goes far beyond the classroom.',
    color: '#CA8A04',
    icon: BookOpen,
  },
  {
    title: 'Innovation Challenges',
    tag: 'Challenges',
    description:
      'Events like B2B — Business to Brand and Hustle Mania push students to ideate, pitch, and execute under real-world constraints.',
    color: '#DC2626',
    icon: Trophy,
  },
  {
    title: 'Hackathons',
    tag: 'Hackathons',
    description:
      'Intensive 24–36 hour sprints like MetaLoop — tackling cutting-edge themes with industry mentors and prize pools up to ₹75,000.',
    color: '#2563EB',
    icon: Zap,
  },
  {
    title: 'E-Summits',
    tag: 'Summits',
    description:
      'The Equinox E-Summit brings together student innovators, startup founders, and investors for 3 days of talks, pitches, and networking.',
    color: '#0891B2',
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
    title: 'Innovation Labs',
    description:
      'High-performance workstations with NVIDIA GPUs for development, design, and rapid prototyping.',
    icon: Lightbulb,
  },
  {
    title: 'Mentorship',
    description:
      'Industry experts and alumni guiding startups through product, business strategy, and fundraising.',
    icon: Handshake,
  },
  {
    title: 'Investor Network',
    description:
      'Curated introductions to angel investors and VCs with access to pitch events across Hyderabad.',
    icon: TrendingUp,
  },
  {
    title: 'Co-Working Space',
    description:
      'Dedicated startup bays and flex desks with 24/7 member access and a professional environment.',
    icon: Layers,
  },
  {
    title: 'Maker Space',
    description:
      '3D printers, laser cutters, CNC routers, soldering benches and full electronics fabrication tools.',
    icon: Printer,
  },
  {
    title: 'Event Auditorium',
    description:
      '300-seat venue with full AV, live-streaming setup, and breakout rooms for every event format.',
    icon: Calendar,
  },
];

export const CIE_FOOTER_SOCIALS = [
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/mlritcie/',
    tint: '#E1306C',
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/cie-center-for-innovation-and-entrepreneurship-mlrit-935971291/',
    tint: '#0A66C2',
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/@mlritcie',
    tint: '#FF0000',
  },
  {
    label: 'X (Twitter)',
    href: 'https://x.com/ciemlrit?s=20',
    tint: '#CCCCCC',
  },
];
