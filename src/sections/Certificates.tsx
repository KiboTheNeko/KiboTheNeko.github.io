import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { certificatesConfig, type CertificateItem } from '../config';

function CertificatePreview({
  src,
  title,
  onPreview,
}: {
  src: string;
  title: string;
  onPreview: () => void;
}) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className="w-full flex flex-col items-center justify-center mb-6"
        style={{
          aspectRatio: '16 / 10',
          background: 'linear-gradient(135deg, rgba(212, 165, 116, 0.08), rgba(168, 85, 247, 0.08))',
          border: '1px dashed rgba(255, 255, 255, 0.12)',
        }}
      >
        <span
          style={{
            fontFamily: "'GeistMono', 'Fira Code', monospace",
            fontSize: 11,
            color: 'rgba(255, 255, 255, 0.45)',
            letterSpacing: '0.06em',
          }}
        >
          {src || 'public/images/certificates/...'}
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onPreview}
      className="w-full overflow-hidden mb-6 block text-left group relative"
      style={{
        aspectRatio: '16 / 10',
        background: '#0b0a10',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        cursor: 'zoom-in',
        padding: 0,
      }}
      title="Click to enlarge certificate"
    >
      <img
        src={encodeURI(src)}
        alt={title}
        onError={() => setErrored(true)}
        className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
        loading="lazy"
      />
      <span
        className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 absolute bottom-2 right-2 px-2 py-1 text-[10px] font-mono"
        style={{
          background: 'rgba(5, 5, 5, 0.85)',
          border: '1px solid rgba(212, 165, 116, 0.4)',
          color: '#d4a574',
        }}
      >
        View ↗
      </span>
    </button>
  );
}

export default function Certificates() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];

    gsap.set([labelRef.current, headlineRef.current], { opacity: 0, y: 30 });
    cards.forEach((card) => gsap.set(card, { opacity: 0, scale: 0.96 }));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.to(labelRef.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
            gsap.to(headlineRef.current, { opacity: 1, y: 0, duration: 0.8, delay: 0.1, ease: 'power2.out' });
            cards.forEach((card, i) => {
              gsap.to(card, { opacity: 1, scale: 1, duration: 0.6, delay: 0.15 + i * 0.06, ease: 'power2.out' });
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="certificates"
      ref={sectionRef}
      style={{
        padding: '160px 48px',
        background: '#050505',
        position: 'relative',
        zIndex: 2,
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div ref={labelRef} className="section-label" style={{ textAlign: 'center', marginBottom: 16 }}>
          {certificatesConfig.sectionLabel}
        </div>
        <h2
          ref={headlineRef}
          style={{
            fontFamily: "'GeistMono', 'Fira Code', monospace",
            fontWeight: 400,
            fontSize: 'clamp(32px, 4vw, 56px)',
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
            color: '#ffffff',
            margin: '0 0 64px 0',
            textAlign: 'center',
          }}
        >
          {certificatesConfig.headline}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3" style={{ gap: 24 }}>
          {certificatesConfig.items.map((cert, i) => (
            <div
              key={cert.title}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              style={{
                background: '#1a1a1a',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                padding: 24,
                transition: 'border-color 0.4s ease, box-shadow 0.4s ease',
                cursor: 'default',
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget;
                el.style.borderColor = 'rgba(212, 165, 116, 0.3)';
                el.style.boxShadow = '0 0 0 1px rgba(212, 165, 116, 0.1)';
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget;
                el.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                el.style.boxShadow = 'none';
              }}
            >
              <CertificatePreview
                src={cert.image}
                title={cert.title}
                onPreview={() => setActiveCert(cert)}
              />

              <span
                style={{
                  fontFamily: "'GeistMono', 'Fira Code', monospace",
                  fontSize: 11,
                  fontWeight: 300,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#d4a574',
                }}
              >
                {cert.issuer}
              </span>
              <h3
                style={{
                  fontFamily: "'GeistMono', 'Fira Code', monospace",
                  fontWeight: 400,
                  fontSize: 17,
                  color: '#ffffff',
                  margin: '10px 0 10px 0',
                  lineHeight: 1.3,
                }}
              >
                {cert.title}
              </h3>
              <p
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 300,
                  fontSize: 13,
                  lineHeight: 1.6,
                  color: 'rgba(255, 255, 255, 0.55)',
                  margin: 0,
                }}
              >
                {cert.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          onClick={() => setActiveCert(null)}
        >
          <div
            className="max-w-4xl w-full bg-[#12101a] border border-white/15 rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div>
                <div className="font-mono text-xs text-[#d4a574] uppercase">{activeCert.issuer}</div>
                <div className="font-mono text-sm text-white">{activeCert.title}</div>
              </div>
              <button
                type="button"
                onClick={() => setActiveCert(null)}
                className="px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-gray-300 font-mono text-xs"
              >
                ✕ Close
              </button>
            </div>
            <div className="p-4 bg-[#08070d] flex items-center justify-center max-h-[78vh]">
              <img
                src={encodeURI(activeCert.image)}
                alt={activeCert.title}
                className="max-w-full max-h-[72vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
