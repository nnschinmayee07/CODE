import { FormEvent, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Terminal } from 'lucide-react';
import { BRAND, EVENTS, VERTICALS } from '../data/clubData';
import { sound } from '../utils/sound';

interface SpotlightSectionProps {
  onReturnToRoom: () => void;
}

interface LogLine {
  type: 'cmd' | 'out' | 'accent';
  text: string;
}

const INITIAL_LOGS: LogLine[] = [
  { type: 'accent', text: 'CODECLUB-OS INTERACTIVE SHELL // TYPE "help" FOR COMMANDS' },
  { type: 'out', text: 'Connected to MLRIT node CC-LAB-01. Ready for input.' },
];

export function SpotlightSection({ onReturnToRoom }: SpotlightSectionProps) {
  const [logs, setLogs] = useState<LogLine[]>(INITIAL_LOGS);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const pushLogs = (entries: LogLine[]) => {
    setLogs((prev) => [...prev.slice(-24), ...entries]);
    window.setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, 20);
  };

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    sound.playTypeTick();

    const base: LogLine[] = [{ type: 'cmd', text: `guest@mlrit:~$ ${raw}` }];

    switch (cmd) {
      case 'help':
        pushLogs([
          ...base,
          { type: 'accent', text: 'AVAILABLE COMMANDS:' },
          { type: 'out', text: '  about    — club mission & identity' },
          { type: 'out', text: '  domains  — list 04 core pillars' },
          { type: 'out', text: '  events   — upcoming & flagship schedule' },
          { type: 'out', text: '  room     — return to the 3D lab room' },
          { type: 'out', text: '  whoami   — current session status' },
          { type: 'out', text: '  clear    — clear terminal buffer' },
        ]);
        break;
      case 'about':
        pushLogs([
          ...base,
          { type: 'accent', text: BRAND.fullName },
          { type: 'out', text: BRAND.subTagline },
        ]);
        break;
      case 'domains':
        pushLogs([
          ...base,
          ...VERTICALS.map((v) => ({
            type: 'out' as const,
            text: `  ${v.number} ${v.title.toUpperCase()} — [${v.code}]`,
          })),
        ]);
        break;
      case 'events':
        pushLogs([
          ...base,
          ...EVENTS.slice(0, 4).map((e) => ({
            type: 'out' as const,
            text: `  ${e.index} | ${e.date} | ${e.title}`,
          })),
        ]);
        break;
      case 'whoami':
        pushLogs([
          ...base,
          { type: 'accent', text: 'visitor@codeclub-mlrit // role: future_builder' },
        ]);
        break;
      case 'room':
        pushLogs([...base, { type: 'accent', text: 'RE-ENTERING 3D LAB CC-LAB-01...' }]);
        window.setTimeout(onReturnToRoom, 350);
        break;
      case 'clear':
        setLogs(INITIAL_LOGS);
        break;
      default:
        pushLogs([
          ...base,
          { type: 'out', text: `command not found: "${cmd}". Try "help".` },
        ]);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  return (
    <section
      style={{
        paddingBlock: 'var(--section-y)',
        borderBottom: '1px solid var(--white-12)',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 'clamp(2.5rem, 5vw, 4.5rem)',
            alignItems: 'center',
          }}
        >
          {/* Left Narrative */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65 }}
          >
            <span className="mono-label">[ 05 // LIVE_SANDBOX ]</span>
            <h2
              style={{
                marginTop: '1rem',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 'clamp(2.2rem, 4.8vw, 4rem)',
                lineHeight: 0.96,
                textTransform: 'uppercase',
              }}
            >
              Talk to the <span style={{ color: 'var(--green)' }}>Machine.</span>
            </h2>
            <p
              style={{
                marginTop: '1.25rem',
                color: 'var(--white-70)',
                lineHeight: 1.7,
                maxWidth: 460,
              }}
            >
              Query the club directly through our built-in CRT command shell — or jump back
              into the 3D lab room anytime with the <strong style={{ color: 'var(--green)' }}>room</strong> command.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1.5rem' }}>
              {['help', 'domains', 'events', 'whoami', 'room'].map((quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => runCommand(quick)}
                  style={{
                    padding: '0.4rem 0.75rem',
                    border: '1px solid var(--green-40)',
                    color: 'var(--green)',
                    background: 'var(--green-04)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    letterSpacing: '0.08em',
                  }}
                >
                  $ {quick}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Right Interactive CRT Terminal */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            style={{
              border: '1px solid var(--green-60)',
              background: 'var(--black)',
              boxShadow: '0 0 50px rgba(102, 255, 0, 0.1)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Header Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.7rem 1rem',
                borderBottom: '1px solid var(--green-40)',
                background: 'var(--green-08)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Terminal size={14} color="#66FF00" />
                <span className="mono-label">CC-LAB-01 // SHELL</span>
              </div>
              <span className="mono-dim">TTY0</span>
            </div>

            {/* Output Scroll Buffer */}
            <div
              ref={scrollRef}
              style={{
                height: 290,
                overflowY: 'auto',
                padding: '1.1rem',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                lineHeight: 1.65,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.35rem',
              }}
            >
              {logs.map((line, i) => (
                <div
                  key={i}
                  style={{
                    color:
                      line.type === 'accent'
                        ? 'var(--green)'
                        : line.type === 'cmd'
                        ? 'var(--white)'
                        : 'var(--white-70)',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {line.text}
                </div>
              ))}
            </div>

            {/* Input Line */}
            <form
              onSubmit={handleSubmit}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.55rem',
                padding: '0.8rem 1rem',
                borderTop: '1px solid var(--white-18)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
              }}
            >
              <span style={{ color: 'var(--green)', flexShrink: 0 }}>&gt;</span>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="type a command (help)..."
                aria-label="Terminal command input"
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--white)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.82rem',
                }}
              />
              <button
                type="submit"
                style={{
                  color: 'var(--green)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  letterSpacing: '0.12em',
                }}
              >
                RUN
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
