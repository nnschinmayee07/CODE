import type { ReactNode } from 'react';
import { Box, Instagram, Linkedin, Mail, MapPin, Youtube } from 'lucide-react';
import { CIE_SITE } from '../data/cieData';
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
        <span className="cie-footer-address">
          {'MLRIT, Dundigal, Hyderabad,\nTelangana 500043'}
        </span>
      </li>
      <li>
        <span className="cie-footer-icon">
          <Mail size={14} />
        </span>
        <a className="cie-footer-mail" href="mailto:ciemlrit@mlrit.ac.in">
          ciemlrit@mlrit.ac.in
        </a>
      </li>
      <li>
        <span className="cie-footer-icon">
          <Mail size={14} />
        </span>
        <a className="cie-footer-mail" href="mailto:cie@mlrinstitutions.ac.in">
          cie@mlrinstitutions.ac.in
        </a>
      </li>
    </ul>
  );
}

const EXPLORE_LINKS: FooterLink[] = [
  { label: 'About Us', href: '#about' },
  { label: 'Verticals', href: '#verticals' },
  { label: 'Gallery', href: `${CIE_SITE}/gallery`, external: true },
];

const PROGRAM_LINKS: FooterLink[] = [
  { label: 'Past Events', href: `${CIE_SITE}/events`, external: true },
  { label: 'Council Members', href: `${CIE_SITE}/council`, external: true },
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
              aria-label="CIE — home"
              onClick={(event) => {
                event.preventDefault();
                scrollToHash('#top');
              }}
            >
              <span className="cie-wordmark cie-wordmark-footer">
                CIE<i>.</i>
              </span>
            </a>
            <h3 className="cie-footer-name">Centre for Innovation &amp; Entrepreneurship</h3>
            <p className="cie-footer-desc">
              A student-driven community at MLRIT where students explore ideas, learn new
              skills, build projects, and grow through experience.
            </p>
            <p className="cie-footer-tag">Making Ideas Happen.</p>
            <div className="cie-footer-socials">
              <FooterSocial label="Instagram" href="https://www.instagram.com/mlritcie/">
                <Instagram size={16} />
              </FooterSocial>
              <FooterSocial
                label="LinkedIn"
                href="https://www.linkedin.com/in/cie-center-for-innovation-and-entrepreneurship-mlrit-935971291/"
              >
                <Linkedin size={16} />
              </FooterSocial>
              <FooterSocial label="YouTube" href="https://www.youtube.com/@mlritcie">
                <Youtube size={16} />
              </FooterSocial>
              <FooterSocial label="X (Twitter)" href="https://x.com/ciemlrit?s=20">
                <XIcon />
              </FooterSocial>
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
          <p>© 2026 MLRIT CIE. All rights reserved.</p>
          <span className="cie-footer-built">
            Built by
            <span className="cie-wordmark cie-wordmark-mini">
              CIE<i>.</i>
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
