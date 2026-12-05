import { useRef, useEffect, useState } from 'react';
import ComponentRain from './ComponentRain';
import { heroConfig } from '../config';

export default function Hero() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [titleWidth, setTitleWidth] = useState<number>(0);
  const [activeSnap, setActiveSnap] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const snaps = heroConfig.snaps || [];

  useEffect(() => {
    const measure = () => {
      if (titleRef.current) setTitleWidth(titleRef.current.offsetWidth);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => {
    if (snaps.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSnap((prev) => (prev + 1) % snaps.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [snaps.length, isPaused]);

  if (!heroConfig.title) {
    return null;
  }

  return (
    <section
      id="hero"
      className="relative w-full overflow-hidden"
      style={{ minHeight: '100vh' }}
    >
      <ComponentRain />
      <div
        className="relative z-10 min-h-screen flex flex-col lg:flex-row lg:items-end justify-end lg:justify-between gap-10 pointer-events-none"
        style={{
          padding: '110px 48px 12vh',
        }}
      >
        {/* Left column: Hero Heading & CTA */}
        <div className="lg:max-w-[48%]">
          <h1
            ref={titleRef}
            className="text-white"
            style={{
              fontFamily: "'GeistMono', 'Fira Code', monospace",
              fontWeight: 400,
              fontSize: 'clamp(36px, 4.6vw, 68px)',
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              textShadow: '0 2px 12px rgba(0,0,0,0.6)',
              marginBottom: '24px',
              width: 'fit-content',
              maxWidth: '720px',
            }}
          >
            {heroConfig.title}
          </h1>
          {heroConfig.subtitleLine1 && (
            <p
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 300,
                fontSize: '16px',
                lineHeight: 1.6,
                color: 'rgba(255, 255, 255, 0.65)',
                margin: '0 0 32px 0',
                width: titleWidth ? Math.min(titleWidth, 640) : 'auto',
                maxWidth: '640px',
                textShadow: '0 2px 8px rgba(0,0,0,0.4)',
              }}
            >
              {heroConfig.subtitleLine1}
            </p>
          )}
          {heroConfig.ctaText && (
            <div style={{ display: 'flex' }} className="pointer-events-auto">
              <a
                href="#gerber-viewer"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#gerber-viewer')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="nav-link"
                style={{
                  color: '#d4a574',
                  borderBottom: '1px solid #d4a574',
                  paddingBottom: '4px',
                  fontSize: '11px',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                }}
                onMouseEnter={(e) => {
                  (e.target as HTMLElement).style.color = '#ffffff';
                  (e.target as HTMLElement).style.borderBottomColor = '#ffffff';
                }}
                onMouseLeave={(e) => {
                  (e.target as HTMLElement).style.color = '#d4a574';
                  (e.target as HTMLElement).style.borderBottomColor = '#d4a574';
                }}
              >
                {heroConfig.ctaText}
              </a>
            </div>
          )}
        </div>

        {/* Right column: Rolling Achievement Photoframe */}
        {snaps.length > 0 && (
          <div
            className="pointer-events-auto w-full lg:w-[48%] max-w-[660px]"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div
              className="rounded-xl overflow-hidden shadow-2xl"
              style={{
                background: 'rgba(10, 9, 16, 0.85)',
                border: '1px solid rgba(212, 165, 116, 0.28)',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7), 0 0 30px rgba(212, 165, 116, 0.08)',
              }}
            >
              {/* Frame Header */}
              <div
                className="flex items-center justify-between px-4 py-2.5"
                style={{
                  background: 'rgba(18, 15, 28, 0.9)',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#d4a574] animate-pulse" />
                  <span
                    style={{
                      fontFamily: "'GeistMono', 'Fira Code', monospace",
                      fontSize: 11,
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: '#d4a574',
                    }}
                  >
                    Achievements & Lab Snaps
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    style={{
                      fontFamily: "'GeistMono', 'Fira Code', monospace",
                      fontSize: 11,
                      color: 'rgba(255, 255, 255, 0.5)',
                    }}
                  >
                    {activeSnap + 1} / {snaps.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSnap((prev) => (prev - 1 + snaps.length) % snaps.length)}
                    aria-label="Previous achievement photo"
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/15 text-white/80 font-mono text-xs transition-colors"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSnap((prev) => (prev + 1) % snaps.length)}
                    aria-label="Next achievement photo"
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/15 text-white/80 font-mono text-xs transition-colors"
                  >
                    ›
                  </button>
                </div>
              </div>

              {/* Rolling Slides Viewport */}
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: '16 / 10', background: '#07060b' }}>
                {snaps.map((snap, idx) => {
                  const isActive = idx === activeSnap;
                  return (
                    <div
                      key={snap.src}
                      className="absolute inset-0 transition-all duration-700 ease-out"
                      style={{
                        opacity: isActive ? 1 : 0,
                        transform: isActive ? 'scale(1)' : 'scale(1.03)',
                        pointerEvents: isActive ? 'auto' : 'none',
                      }}
                    >
                      {/* Soft blurred ambient backdrop */}
                      <img
                        src={snap.src}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover blur-xl opacity-30 scale-110"
                      />
                      {/* Uncropped main achievement image */}
                      <img
                        src={snap.src}
                        alt={snap.caption || `Achievement ${idx + 1}`}
                        className="relative z-10 w-full h-full object-contain p-2"
                      />
                    </div>
                  );
                })}

                {/* Bottom Caption & Progress Dots */}
                <div
                  className="absolute bottom-0 left-0 right-0 z-20 px-4 py-2.5 flex items-center justify-between gap-3"
                  style={{
                    background: 'linear-gradient(to top, rgba(5, 5, 8, 0.92), rgba(5, 5, 8, 0.25), transparent)',
                  }}
                >
                  <span
                    className="truncate"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: 12,
                      color: 'rgba(255, 255, 255, 0.85)',
                    }}
                  >
                    {snaps[activeSnap]?.caption || 'Engineering Milestone'}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {snaps.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveSnap(idx)}
                        aria-label={`View photo ${idx + 1}`}
                        className="h-1.5 rounded-full transition-all"
                        style={{
                          width: idx === activeSnap ? 18 : 6,
                          background: idx === activeSnap ? '#d4a574' : 'rgba(255, 255, 255, 0.3)',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
