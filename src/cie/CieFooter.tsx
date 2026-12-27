import type { ReactNode } from 'react';
import { Box, Github, Instagram, Linkedin, Mail, MapPin } from 'lucide-react';
import { CLUB, CIE_FOOTER_SOCIALS } from '../data/cieData';
import { scrollToHash } from './scrollToHash';

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

function FooterLinkCol({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <h3 className="cie-footer-h">{title}</h3>
      <ul className="cie-footer-list">
        {links.map((link) => (
          <li key={link.label}>
            <a
              className="cie-footer-link"
              href={link.href}
              {...(link.external ? { target: '_blank', rel: 'noreferrer' } : {})}
              onClick={(event) => {
                if (link.external) return;
                event.preventDefault();
                scrollToHash(link.href);
              }}
            >
              <span className="cie-footer-bar" aria-hidden="true" />
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function XIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const SOCIAL_ICONS: Record<string, ReactNode> = {
  GitHub: <Github size={16} />,
  Instagram: <Instagram size={16} />,
  LinkedIn: <Linkedin size={16} />,
  'X / Twitter': <XIcon />,
};

function FooterSocial({ label, href, children }: { label: string; href: string; children: ReactNode }) {
  return (
    <a
      className="cie-social"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
    >
      {children}
    </a>
  );
}

function ContactList() {
  return (
    <ul className="cie-footer-contact">
      <li>
        <span className="cie-footer-icon">
          <MapPin size={14} />
        </span>
        <span className="cie-footer-address">{CLUB.address}</span>
      </li>
      <li>
        <span className="cie-footer-icon">
          <Mail size={14} />
        </span>
        <a className="cie-footer-mail" href={`mailto:${CLUB.email}`}>
          {CLUB.email}
        </a>
      </li>
    </ul>
  );
}

const EXPLORE_LINKS: FooterLink[] = [
  { label: 'About Us', href: '#about' },
  { label: 'Verticals', href: '#verticals' },
  { label: 'Journey', href: '#journey' },
];

const PROGRAM_LINKS: FooterLink[] = [
  { label: 'Featured Programs', href: '#programs' },
  { label: 'Facilities', href: '#facilities' },
  { label: 'Contact Us', href: '#contact' },
];

export function CieFooter({ onReturnToRoom }: { onReturnToRoom: () => void }) {
  return (
    <footer className="cie-footer">
      <div className="cie-container cie-footer-inner">
        {/* Mobile columns */}
        <div className="cie-footer-mobile-cols">
          <FooterLinkCol title="Explore" links={EXPLORE_LINKS} />
          <FooterLinkCol title="Programs" links={PROGRAM_LINKS} />
        </div>
        <div className="cie-footer-mobile-contact">
          <h3 className="cie-footer-h">Contact</h3>
          <ContactList />
        </div>

        {/* Desktop four-column grid */}
        <div className="cie-footer-grid">
          <div>
            <a
              href="#top"
              className="cie-footer-logo-link"
              aria-label="CODE Club — home"
              onClick={(event) => {
                event.preventDefault();
                scrollToHash('#top');
              }}
            >
              <span className="cie-wordmark cie-wordmark-footer">
                {CLUB.wordmark}
                <i>.</i>
              </span>
            </a>
            <h3 className="cie-footer-name">CODE CLUB // MLRIT</h3>
            <p className="cie-footer-desc">
              A student-driven community at MLRIT where students explore ideas, learn new
              skills, build projects, and grow through code.
            </p>
            <p className="cie-footer-tag">{CLUB.tagline}</p>
            <div className="cie-footer-socials">
              {CIE_FOOTER_SOCIALS.map((social) => (
                <FooterSocial key={social.label} label={social.label} href={social.href}>
                  {SOCIAL_ICONS[social.label]}
                </FooterSocial>
              ))}
            </div>
          </div>

          <FooterLinkCol title="Explore" links={EXPLORE_LINKS} />
          <FooterLinkCol title="Programs" links={PROGRAM_LINKS} />

          <div>
            <h3 className="cie-footer-h">Contact</h3>
            <ContactList />
          </div>
        </div>

        <div className="cie-footer-bottom">
          <p>© 2026 CODE CLUB // MLRIT. All rights reserved.</p>
          <span className="cie-footer-built">
            Built by
            <span className="cie-wordmark cie-wordmark-mini">
              {CLUB.wordmark}
              <i>.</i>
            </span>
          </span>
          <button type="button" className="cie-footer-lab" onClick={onReturnToRoom}>
            <Box size={12} /> Enter 3D Lab
          </button>
        </div>
      </div>
    </footer>
  );
}
