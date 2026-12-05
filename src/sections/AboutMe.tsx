import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { aboutConfig, chatbotConfig } from '../config';

function YouTubePlayIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}

export default function AboutMe() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const { youtube } = aboutConfig;
  const [latestVideoId, setLatestVideoId] = useState<string>(youtube.fallbackVideoId.trim());
  const [latestTitle, setLatestTitle] = useState<string | null>(null);

  useEffect(() => {
    gsap.set([leftRef.current, rightRef.current], { opacity: 0, y: 30 });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.to(leftRef.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
            gsap.to(rightRef.current, { opacity: 1, y: 0, duration: 0.8, delay: 0.15, ease: 'power2.out' });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  // Automatically fetch the newest upload ID from the Worker's /youtube-latest RSS endpoint
  useEffect(() => {
    const workerBase = chatbotConfig.apiEndpoint.replace(/\/+$/, '');
    if (!workerBase.startsWith('http')) return;

    fetch(`${workerBase}/youtube-latest`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { videoId?: string | null; title?: string | null } | null) => {
        if (data?.videoId) setLatestVideoId(data.videoId);
        if (data?.title) setLatestTitle(data.title);
      })
      .catch(() => {
        // Keep fallbackVideoId if feed fetch fails
      });
  }, []);

  // Direct video embed works reliably across browsers (unlike listType=playlist on UU... playlists)
  const embedSrc = latestVideoId
    ? `https://www.youtube.com/embed/${encodeURIComponent(latestVideoId)}?autoplay=1&mute=1&playsinline=1&rel=0`
    : youtube.uploadsPlaylistId.trim()
      ? `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(youtube.uploadsPlaylistId.trim())}&autoplay=1&mute=1&playsinline=1&rel=0`
      : null;

  return (
    <section
      id="about"
      ref={sectionRef}
      style={{
        padding: '140px 48px',
        background: '#0a0a0e',
        position: 'relative',
        zIndex: 2,
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
      }}
    >
      <div style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center" style={{ gap: '48px' }}>
          {/* Left column: Friendly bio & resume highlights */}
          <div ref={leftRef} className="lg:col-span-5">
            <div className="section-label" style={{ marginBottom: 20 }}>
              {aboutConfig.sectionLabel}
            </div>

            <h2
              style={{
                fontFamily: "'GeistMono', 'Fira Code', monospace",
                fontWeight: 400,
                fontSize: 'clamp(30px, 3.8vw, 48px)',
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
                color: '#ffffff',
                margin: '0 0 24px 0',
              }}
            >
              {aboutConfig.headline}
            </h2>

            <p
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 400,
                fontSize: 17,
                lineHeight: 1.65,
                color: '#d4a574',
                margin: '0 0 20px 0',
                paddingLeft: 16,
                borderLeft: '2px solid #d4a574',
              }}
            >
              {aboutConfig.bioIntro}
            </p>

            {aboutConfig.bioParagraphs.map((para, idx) => (
              <p
                key={idx}
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 300,
                  fontSize: 15,
                  lineHeight: 1.75,
                  color: 'rgba(255, 255, 255, 0.68)',
                  margin: '0 0 16px 0',
                }}
              >
                {para}
              </p>
            ))}

            {/* Education & Location */}
            <div
              className="mt-6 pt-5 border-t border-white/10 space-y-1.5"
              style={{ fontFamily: "'GeistMono', 'Fira Code', monospace", fontSize: 12 }}
            >
              <div className="text-white/80">{aboutConfig.education}</div>
              <div className="text-white/45">{aboutConfig.location}</div>
            </div>

            {/* Skill & Credential Pills */}
            <div className="flex flex-wrap gap-2 mt-6">
              {aboutConfig.highlights.map((item) => (
                <span
                  key={item}
                  style={{
                    fontFamily: "'GeistMono', 'Fira Code', monospace",
                    fontSize: 11,
                    padding: '6px 12px',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: 'rgba(255, 255, 255, 0.78)',
                  }}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Right column: YouTube Channel & Embedded Autoplay Video */}
          <div ref={rightRef} className="lg:col-span-7">
            <div
              style={{
                background: '#12101a',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                overflow: 'hidden',
              }}
            >
              {/* Header bar */}
              <div
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                style={{
                  background: '#181424',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <div className="flex items-center gap-2.5">
                  <span style={{ color: '#d4a574' }}>
                    <YouTubePlayIcon />
                  </span>
                  <div>
                    <div
                      style={{
                        fontFamily: "'GeistMono', 'Fira Code', monospace",
                        fontSize: 11,
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: '#d4a574',
                      }}
                    >
                      {youtube.sectionTitle}
                    </div>
                    <div
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: 13,
                        color: '#ffffff',
                      }}
                    >
                      {youtube.channelName}{' '}
                      <span className="text-white/45">({youtube.channelHandle})</span>
                    </div>
                  </div>
                </div>

                <a
                  href={youtube.channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontFamily: "'GeistMono', 'Fira Code', monospace",
                    fontSize: 11,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: '#050505',
                    background: '#d4a574',
                    padding: '8px 14px',
                    textDecoration: 'none',
                    transition: 'opacity 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.88';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1';
                  }}
                >
                  Visit Channel →
                </a>
              </div>

              {/* 16:9 Video Area */}
              <div className="relative w-full" style={{ aspectRatio: '16 / 9', background: '#07060b' }}>
                {embedSrc ? (
                  <iframe
                    src={embedSrc}
                    title={latestTitle || `${youtube.channelName} Latest Video`}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <a
                      href={youtube.channelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nav-link"
                      style={{
                        color: '#d4a574',
                        borderBottom: '1px solid #d4a574',
                      }}
                    >
                      Open {youtube.channelHandle} on YouTube ↗
                    </a>
                  </div>
                )}
              </div>

              {/* Caption Footer */}
              <div
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2"
                style={{
                  borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 13,
                  color: 'rgba(255, 255, 255, 0.6)',
                }}
              >
                <span>{latestTitle || youtube.caption}</span>
                {latestVideoId && (
                  <a
                    href={`https://www.youtube.com/watch?v=${encodeURIComponent(latestVideoId)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontFamily: "'GeistMono', 'Fira Code', monospace",
                      fontSize: 11,
                      color: '#d4a574',
                      textDecoration: 'none',
                    }}
                  >
                    Watch on YouTube ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
