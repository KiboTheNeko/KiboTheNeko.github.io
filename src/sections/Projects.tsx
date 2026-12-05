import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { projectsConfig } from '../config';

export default function Projects() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    const items = itemRefs.current.filter(Boolean) as HTMLAnchorElement[];

    gsap.set([labelRef.current, headlineRef.current], { opacity: 0, y: 30 });
    items.forEach((item) => gsap.set(item, { opacity: 0, y: 36 }));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.to(labelRef.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
            gsap.to(headlineRef.current, { opacity: 1, y: 0, duration: 0.8, delay: 0.1, ease: 'power2.out' });
            items.forEach((item, i) => {
              gsap.to(item, { opacity: 1, y: 0, duration: 0.7, delay: 0.2 + i * 0.08, ease: 'power2.out' });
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
      id="projects"
      ref={sectionRef}
      style={{
        padding: '140px 48px',
        background: '#1a1a1a',
        position: 'relative',
        zIndex: 2,
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div ref={labelRef} className="section-label" style={{ marginBottom: 16 }}>
            {projectsConfig.sectionLabel}
          </div>
          <div ref={headlineRef}>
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
              {projectsConfig.headline}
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
              {projectsConfig.subline}
            </p>
          </div>
        </div>

        {/* Balanced 3-column project grid below */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projectsConfig.items.map((project, i) => {
            const isInternal = project.link.startsWith('#');
            return (
              <a
                key={project.title}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                href={project.link}
                target={isInternal ? undefined : '_blank'}
                rel={isInternal ? undefined : 'noopener noreferrer'}
                onClick={
                  isInternal
                    ? (e) => {
                        e.preventDefault();
                        document.querySelector(project.link)?.scrollIntoView({ behavior: 'smooth' });
                      }
                    : undefined
                }
                className="group flex flex-col justify-between p-7 transition-all duration-300"
                style={{
                  background: '#111114',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  textDecoration: 'none',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(212, 165, 116, 0.45)';
                  e.currentTarget.style.transform = 'translateY(-4px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: "'GeistMono', 'Fira Code', monospace",
                      fontSize: 11,
                      color: '#d4a574',
                      letterSpacing: '0.12em',
                      marginBottom: 12,
                    }}
                  >
                    0{i + 1}
                  </div>
                  <h3
                    className="group-hover:text-[#d4a574] transition-colors duration-300"
                    style={{
                      fontFamily: "'GeistMono', 'Fira Code', monospace",
                      fontWeight: 400,
                      fontSize: 17,
                      color: '#ffffff',
                      margin: '0 0 12px 0',
                      lineHeight: 1.35,
                    }}
                  >
                    {project.title}
                  </h3>
                  <p
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 300,
                      fontSize: 14,
                      lineHeight: 1.65,
                      color: 'rgba(255, 255, 255, 0.58)',
                      margin: 0,
                    }}
                  >
                    {project.description}
                  </p>
                </div>

                <div
                  className="mt-6 pt-4 flex items-center justify-between"
                  style={{
                    borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                    fontFamily: "'GeistMono', 'Fira Code', monospace",
                    fontSize: 11,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: '#d4a574',
                  }}
                >
                  <span>{isInternal ? 'Inspect in Gerber Viewer' : 'View Repository'}</span>
                  <span className="group-hover:translate-x-1 transition-transform duration-300">
                    {isInternal ? '↑' : '↗'}
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
