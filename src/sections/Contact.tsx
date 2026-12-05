import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { contactConfig } from '../config';

function YouTubeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4a574" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4a574" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4a574" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4a574" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const platformIcons: Record<string, React.FC> = {
  YouTube: YouTubeIcon,
  LinkedIn: LinkedInIcon,
  GitHub: GitHubIcon,
  Instagram: InstagramIcon,
};

export default function Contact() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.set([leftRef.current, rightRef.current], { opacity: 0, y: 30 });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.to(leftRef.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
            gsap.to(rightRef.current, { opacity: 1, y: 0, duration: 0.8, delay: 0.1, ease: 'power2.out' });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="contact"
      ref={sectionRef}
      style={{
        padding: '160px 48px',
        background: '#1a1a1a',
        position: 'relative',
        zIndex: 2,
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div className="flex flex-col md:flex-row" style={{ gap: '80px' }}>
          {/* Left column - Contact info */}
          <div ref={leftRef} style={{ flex: '0 0 40%' }}>
            <div className="section-label" style={{ marginBottom: 24 }}>
              {contactConfig.sectionLabel}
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
              {contactConfig.headline}
            </h2>
            <p
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 300,
                fontSize: 15,
                lineHeight: 1.7,
                color: 'rgba(255, 255, 255, 0.6)',
                marginTop: 16,
              }}
            >
              {contactConfig.subline}
            </p>
            <div style={{ marginTop: 32 }}>
              <a
                href={`mailto:${contactConfig.email}`}
                style={{
                  fontFamily: "'GeistMono', 'Fira Code', monospace",
                  fontWeight: 400,
                  fontSize: 14,
                  color: '#d4a574',
                  textDecoration: 'none',
                  display: 'block',
                  marginBottom: 8,
                }}
                onMouseEnter={(e) => { (e.target as HTMLElement).style.textDecoration = 'underline'; }}
                onMouseLeave={(e) => { (e.target as HTMLElement).style.textDecoration = 'none'; }}
              >
                {contactConfig.email}
              </a>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 300,
                  fontSize: 13,
                  color: 'rgba(255, 255, 255, 0.4)',
                }}
              >
                {contactConfig.location}
              </span>
            </div>
          </div>

          {/* Right column - Social links grid */}
          <div ref={rightRef} style={{ flex: '1 1 60%' }}>
            <div className="grid grid-cols-1 sm:grid-cols-2" style={{ gap: 16 }}>
              {contactConfig.socials.map((social) => {
                const Icon = platformIcons[social.platform];
                return (
                  <a
                    key={social.platform}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'block',
                      background: '#050505',
                      border: '1px solid rgba(255, 255, 255, 0.06)',
                      padding: 24,
                      textDecoration: 'none',
                      transition: 'all 0.3s ease',
                      overflow: 'hidden',
                      minWidth: 0,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(212, 165, 116, 0.3)';
                      e.currentTarget.style.transform = 'translateX(4px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                      e.currentTarget.style.transform = 'translateX(0)';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                      {Icon && <Icon />}
                      <span
                        style={{
                          fontFamily: "'GeistMono', 'Fira Code', monospace",
                          fontWeight: 400,
                          fontSize: 14,
                          color: '#ffffff',
                        }}
                      >
                        {social.platform}
                      </span>
                    </div>
                    <p
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 300,
                        fontSize: 12,
                        color: 'rgba(255, 255, 255, 0.5)',
                        margin: '0 0 8px 0',
                      }}
                    >
                      {social.description}
                    </p>
                    <span
                      style={{
                        display: 'block',
                        fontFamily: "'GeistMono', 'Fira Code', monospace",
                        fontWeight: 300,
                        fontSize: 11,
                        letterSpacing: '0.04em',
                        color: '#d4a574',
                        overflowWrap: 'anywhere',
                        wordBreak: 'break-word',
                      }}
                    >
                      {social.handle}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
