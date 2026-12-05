import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { storeConfig } from '../config';

function RepoImage({ src, alt }: { src: string; alt: string }) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center p-4 text-center"
        style={{
          background: 'linear-gradient(135deg, rgba(212, 165, 116, 0.08), rgba(168, 85, 247, 0.08))',
        }}
      >
        <span
          style={{
            fontFamily: "'GeistMono', 'Fira Code', monospace",
            fontSize: 11,
            color: 'rgba(255, 255, 255, 0.45)',
          }}
        >
          Add image at public{src}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setErrored(true)}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        padding: 8,
        transition: 'transform 0.5s ease',
      }}
      className="hover:scale-[1.03]"
      loading="lazy"
    />
  );
}

function GitHubSmallIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export default function Store() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];

    gsap.set(headerRef.current, { opacity: 0, y: 30 });
    cards.forEach((card) => gsap.set(card, { opacity: 0, y: 40 }));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.to(headerRef.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
            cards.forEach((card, i) => {
              gsap.to(card, { opacity: 1, y: 0, duration: 0.7, delay: 0.1 + i * 0.12, ease: 'power2.out' });
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="store"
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
        <div ref={headerRef} style={{ textAlign: 'center', marginBottom: 64 }}>
          <div className="section-label" style={{ marginBottom: 16 }}>
            {storeConfig.sectionLabel}
          </div>
          <h2
            style={{
              fontFamily: "'GeistMono', 'Fira Code', monospace",
              fontWeight: 400,
              fontSize: 'clamp(32px, 4vw, 56px)',
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              color: '#ffffff',
              margin: 0,
            }}
          >
            {storeConfig.headline}
          </h2>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 300,
              fontSize: 15,
              lineHeight: 1.7,
              color: 'rgba(255, 255, 255, 0.6)',
              maxWidth: 620,
              margin: '16px auto 0',
            }}
          >
            {storeConfig.subline}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3" style={{ gap: 24 }}>
          {storeConfig.products.map((product, i) => (
            <div
              key={product.title}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="flex flex-col justify-between"
              style={{
                background: '#1a1a1a',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                overflow: 'hidden',
                transition: 'transform 0.4s ease, border-color 0.4s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = 'rgba(212, 165, 116, 0.25)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
              }}
            >
              <div>
                {/* Product image */}
                <div
                  style={{
                    aspectRatio: '16/10',
                    background: '#0b0a10',
                    overflow: 'hidden',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                  }}
                >
                  <RepoImage src={product.image} alt={product.title} />
                </div>

                {/* Product info */}
                <div style={{ padding: '24px 20px 16px' }}>
                  <div className="flex items-start justify-between gap-2" style={{ marginBottom: 8 }}>
                    <h3
                      style={{
                        fontFamily: "'GeistMono', 'Fira Code', monospace",
                        fontWeight: 400,
                        fontSize: 16,
                        color: '#ffffff',
                        margin: 0,
                      }}
                    >
                      {product.title}
                    </h3>
                    <span
                      className="shrink-0"
                      style={{
                        fontFamily: "'GeistMono', 'Fira Code', monospace",
                        fontWeight: 400,
                        fontSize: 13,
                        color: '#d4a574',
                      }}
                    >
                      {product.price}
                    </span>
                  </div>
                  <p
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 300,
                      fontSize: 13,
                      lineHeight: 1.55,
                      color: 'rgba(255, 255, 255, 0.55)',
                      margin: 0,
                    }}
                  >
                    {product.description}
                  </p>
                </div>
              </div>

              {/* GitHub Repo Actions */}
              <div
                className="flex items-center justify-between gap-3"
                style={{ padding: '0 20px 22px' }}
              >
                <a
                  href={product.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 shrink-0"
                  style={{
                    fontFamily: "'GeistMono', 'Fira Code', monospace",
                    fontSize: 11,
                    fontWeight: 400,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    background: 'transparent',
                    padding: '9px 14px',
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    const btn = e.currentTarget;
                    btn.style.background = '#d4a574';
                    btn.style.color = '#050505';
                    btn.style.borderColor = '#d4a574';
                  }}
                  onMouseLeave={(e) => {
                    const btn = e.currentTarget;
                    btn.style.background = 'transparent';
                    btn.style.color = '#ffffff';
                    btn.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                  }}
                >
                  <GitHubSmallIcon />
                  <span>GitHub Repo</span>
                  <span>↗</span>
                </a>

                {product.repoLabel && (
                  <span
                    className="truncate min-w-0"
                    style={{
                      fontFamily: "'GeistMono', 'Fira Code', monospace",
                      fontSize: 10,
                      color: 'rgba(255, 255, 255, 0.35)',
                    }}
                    title={product.githubUrl}
                  >
                    {product.repoLabel}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <a
            href="https://github.com/KiboTheNeko?tab=repositories"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link inline-flex items-center gap-2"
            style={{
              color: '#d4a574',
              borderBottom: '1px solid #d4a574',
              paddingBottom: 4,
            }}
          >
            <span>Browse All Public Repositories on GitHub</span>
            <span>↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
