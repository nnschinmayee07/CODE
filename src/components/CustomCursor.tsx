import { useEffect, useState } from 'react';

export function CustomCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!media.matches) return;
    setEnabled(true);
    document.body.classList.add('has-custom-cursor');

    const move = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button, input, textarea, [data-cursor="interactive"]')) {
        setHovering(true);
      } else {
        setHovering(false);
      }
    };

    const down = () => setPressed(true);
    const up = () => setPressed(false);

    window.addEventListener('mousemove', move);
    window.addEventListener('mousedown', down);
    window.addEventListener('mouseup', up);

    return () => {
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mousedown', down);
      window.removeEventListener('mouseup', up);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      {/* Outer Reticle Ring */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: hovering ? 40 : 24,
          height: hovering ? 40 : 24,
          border: `1.5px solid ${hovering ? '#66FF00' : 'rgba(255, 255, 255, 0.7)'}`,
          background: hovering ? 'rgba(102, 255, 0, 0.08)' : 'transparent',
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${pressed ? 0.8 : 1})`,
          transition: 'width 0.2s cubic-bezier(0.16, 1, 0.3, 1), height 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease, background 0.2s ease',
          pointerEvents: 'none',
          zIndex: 9999,
        }}
      />
      {/* Precision Center Dot */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 4,
          height: 4,
          background: '#66FF00',
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`,
          pointerEvents: 'none',
          zIndex: 10000,
        }}
      />
    </>
  );
}
