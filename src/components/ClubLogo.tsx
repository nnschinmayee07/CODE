import { useEffect, useState } from 'react';
import { BRAND } from '../data/clubData';

interface ClubLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSlotHint?: boolean;
  className?: string;
}

/**
 * Renders the OFFICIAL supplied Code Club MLRIT logo image from
 * public/assets/logo.svg | logo.png | logo.webp while preserving exact proportions
 * and never recoloring/distorting it.
 *
 * Until the official asset file is placed in d:\code\public\assets\, it renders
 * a sharp, minimal geometric wireframe wordmark slot labeled for easy replacement.
 */
export function ClubLogo({ size = 'md', showSlotHint = false, className = '' }: ClubLogoProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    const tryLoad = async () => {
      for (const candidate of BRAND.logoCandidates) {
        try {
          const res = await fetch(candidate, { method: 'HEAD' });
          const contentType = res.headers.get('content-type') || '';
          if (res.ok && contentType.startsWith('image/')) {
            if (active) {
              setResolvedSrc(candidate);
              setChecked(true);
            }
            return;
          }
        } catch {
          // continue checking next candidate
        }
      }
      if (active) {
        setChecked(true);
      }
    };
    tryLoad();
    return () => {
      active = false;
    };
  }, []);

  const dimensions = {
    sm: { height: 28, fontSize: '0.88rem', box: 26 },
    md: { height: 42, fontSize: '1.15rem', box: 36 },
    lg: { height: 84, fontSize: '2.1rem', box: 68 },
    xl: { height: 120, fontSize: 'clamp(2.2rem, 5vw, 4.2rem)', box: 84 },
  }[size];

  if (resolvedSrc) {
    return (
      <img
        src={resolvedSrc}
        alt="Code Club MLRIT Official Logo"
        className={className}
        style={{
          height: `${dimensions.height}px`,
          width: 'auto',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    );
  }

  return (
    <div
      className={className}
      aria-label="Code Club MLRIT Logo Slot"
      title={checked ? 'Drop official logo in public/assets/logo.png or logo.svg' : 'Code Club MLRIT'}
      style={{
        display: 'inline-flex',
        flexDirection: size === 'xl' || size === 'lg' ? 'column' : 'row',
        alignItems: 'center',
        gap: size === 'sm' ? '0.6rem' : size === 'md' ? '0.75rem' : '1.1rem',
        userSelect: 'none',
      }}
    >
      {/* Crisp geometric bracket mark — preserves clean emblem proportions until official logo is supplied */}
      <svg
        width={dimensions.box}
        height={dimensions.box}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="60" height="60" stroke="#66FF00" strokeWidth="2.5" />
        <path
          d="M23 20L12 32L23 44"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M41 20L52 32L41 44"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path d="M35 16L29 48" stroke="#66FF00" strokeWidth="3.2" strokeLinecap="square" />
      </svg>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: size === 'xl' || size === 'lg' ? 'center' : 'flex-start',
          lineHeight: 1,
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: dimensions.fontSize,
            letterSpacing: size === 'xl' ? '0.08em' : '0.05em',
            color: 'var(--white)',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          CODE <span style={{ color: 'var(--green)' }}>CLUB</span>
        </span>
        {(size === 'lg' || size === 'xl' || size === 'md') && (
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: size === 'xl' ? '0.88rem' : size === 'lg' ? '0.74rem' : '0.6rem',
              letterSpacing: '0.28em',
              color: 'var(--white-70)',
              marginTop: size === 'md' ? '0.2rem' : '0.45rem',
            }}
          >
            // MLRIT
          </span>
        )}
        {showSlotHint && (
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.62rem',
              letterSpacing: '0.18em',
              color: 'var(--green-60)',
              marginTop: '0.85rem',
              border: '1px dashed var(--green-40)',
              padding: '0.3rem 0.7rem',
            }}
          >
            [ OFFICIAL LOGO SLOT — DROP /public/assets/logo.svg ]
          </span>
        )}
      </div>
    </div>
  );
}
