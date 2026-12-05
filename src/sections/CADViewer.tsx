import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import gsap from 'gsap';
import { cadViewerConfig } from '../config';
import { loadStepAsThreeGroup } from '../lib/stepLoader';

interface LoadedModelInfo {
  group: THREE.Group;
  meshCount: number;
  triangleCount: number;
}

function StepScene({
  model,
  autoRotate,
}: {
  model: LoadedModelInfo | null;
  autoRotate: boolean;
}) {
  return (
    <>
      <ambientLight intensity={0.65} />
      <hemisphereLight args={['#ffffff', '#1f1a2e', 0.5]} />
      <directionalLight position={[6, 8, 6]} intensity={1.1} color="#fff5e6" />
      <directionalLight position={[-6, -4, -5]} intensity={0.5} color="#a855f7" />
      <directionalLight position={[0, -6, 4]} intensity={0.35} color="#d4a574" />
      {model && <primitive object={model.group} />}
      <OrbitControls
        enableDamping
        dampingFactor={0.06}
        autoRotate={autoRotate}
        autoRotateSpeed={1.1}
        enablePan
        minDistance={1.5}
        maxDistance={10}
      />
    </>
  );
}

export default function CADViewer() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeFile, setActiveFile] = useState(0);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadedModel, setLoadedModel] = useState<LoadedModelInfo | null>(null);

  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
    gsap.set(headerRef.current, { opacity: 0, y: 30 });
    cards.forEach((card) => gsap.set(card, { opacity: 0, y: 32 }));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.to(headerRef.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
            cards.forEach((card, i) => {
              gsap.to(card, { opacity: 1, y: 0, duration: 0.7, delay: 0.12 + i * 0.08, ease: 'power2.out' });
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

  // Load .STEP geometry ONLY when the user explicitly opens the 3D viewer
  useEffect(() => {
    if (!isViewerOpen) return;
    const current = cadViewerConfig.files[activeFile];
    if (!current?.fileUrl) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    loadStepAsThreeGroup(current.fileUrl)
      .then((res) => {
        if (!cancelled) {
          setLoadedModel(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to parse STEP file');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeFile, isViewerOpen]);

  // Close modal with Escape key
  useEffect(() => {
    if (!isViewerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsViewerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isViewerOpen]);

  const openViewerAt = (index: number) => {
    setActiveFile(index);
    setIsViewerOpen(true);
  };

  const currentFile = cadViewerConfig.files[activeFile];

  return (
    <section
      id="cad"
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
        {/* Centered Header + Quick Launch Button */}
        <div ref={headerRef} className="text-center max-w-2xl mx-auto mb-14">
          <div className="section-label" style={{ marginBottom: 16 }}>
            {cadViewerConfig.sectionLabel}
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
            {cadViewerConfig.headline}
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
            {cadViewerConfig.subline}
          </p>

          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={() => openViewerAt(activeFile)}
              className="inline-flex items-center gap-2.5 px-6 py-3 transition-all duration-300"
              style={{
                fontFamily: "'GeistMono', 'Fira Code', monospace",
                fontSize: 12,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                background: '#d4a574',
                color: '#050505',
                fontWeight: 500,
                border: '1px solid #d4a574',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.9';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
            >
              <span>Launch 3D STEP Viewer</span>
              <span>→</span>
            </button>
          </div>
        </div>

        {/* CAD Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cadViewerConfig.files.map((file, i) => (
            <div
              key={file.name}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="flex flex-col justify-between p-7 transition-all duration-300"
              style={{
                background: '#111115',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(212, 165, 116, 0.4)';
                e.currentTarget.style.transform = 'translateY(-3px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    style={{
                      fontFamily: "'GeistMono', 'Fira Code', monospace",
                      fontSize: 11,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: '#d4a574',
                    }}
                  >
                    {file.software}
                  </span>
                  <span
                    style={{
                      fontFamily: "'GeistMono', 'Fira Code', monospace",
                      fontSize: 11,
                      color: 'rgba(255, 255, 255, 0.45)',
                    }}
                  >
                    {file.dimensions}
                  </span>
                </div>

                <h3
                  style={{
                    fontFamily: "'GeistMono', 'Fira Code', monospace",
                    fontWeight: 400,
                    fontSize: 18,
                    color: '#ffffff',
                    margin: '0 0 12px 0',
                  }}
                >
                  {file.name}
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
                  {file.description}
                </p>
              </div>

              <div
                className="mt-6 pt-4 flex flex-wrap items-center justify-between gap-3"
                style={{ borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}
              >
                <button
                  type="button"
                  onClick={() => openViewerAt(i)}
                  className="inline-flex items-center gap-2 px-4 py-2 transition-all duration-300"
                  style={{
                    fontFamily: "'GeistMono', 'Fira Code', monospace",
                    fontSize: 11,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: '#ffffff',
                    border: '1px solid rgba(212, 165, 116, 0.45)',
                    background: 'rgba(212, 165, 116, 0.08)',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#d4a574';
                    e.currentTarget.style.color = '#050505';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(212, 165, 116, 0.08)';
                    e.currentTarget.style.color = '#ffffff';
                  }}
                >
                  <span>View 3D Model</span>
                  <span>→</span>
                </button>

                {file.fileUrl && (
                  <a
                    href={encodeURI(file.fileUrl)}
                    download
                    style={{
                      fontFamily: "'GeistMono', 'Fira Code', monospace",
                      fontSize: 11,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: 'rgba(255, 255, 255, 0.65)',
                      textDecoration: 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = '#d4a574';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'rgba(255, 255, 255, 0.65)';
                    }}
                  >
                    Download .STEP ↗
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* On-Demand 3D STEP Viewer Modal */}
      {isViewerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setIsViewerOpen(false)}
        >
          <div
            className="w-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            style={{
              background: '#0e0d14',
              border: '1px solid rgba(212, 165, 116, 0.3)',
              height: 'min(84vh, 720px)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0"
              style={{
                background: '#15131f',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <div className="min-w-0">
                <div className="font-mono text-xs text-[#d4a574] truncate">
                  {currentFile?.name}
                </div>
                <div className="font-sans text-xs text-gray-400">
                  {currentFile?.software} · {currentFile?.dimensions}
                  {loadedModel && !loading && (
                    <span className="ml-2 text-white/60">
                      ({loadedModel.meshCount} parts · {loadedModel.triangleCount.toLocaleString()} tris)
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {currentFile?.fileUrl && (
                  <a
                    href={encodeURI(currentFile.fileUrl)}
                    download
                    className="px-3 py-1.5 rounded-lg border border-white/15 hover:border-[#d4a574] text-xs font-mono text-gray-200 transition-colors"
                    style={{ textDecoration: 'none' }}
                  >
                    Download .STEP ↗
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setAutoRotate((prev) => !prev)}
                  className="px-3 py-1.5 rounded-lg border border-white/15 hover:border-white/30 text-xs font-mono text-gray-200 transition-colors"
                >
                  {autoRotate ? 'Pause Spin' : 'Auto Spin'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsViewerOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-xs font-mono text-gray-200 transition-colors"
                >
                  ✕ Close
                </button>
              </div>
            </div>

            {/* Quick Model Switcher Pills */}
            <div
              className="px-5 py-2.5 flex flex-wrap items-center gap-2 shrink-0"
              style={{
                background: '#110f1a',
                borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              {cadViewerConfig.files.map((file, idx) => (
                <button
                  key={file.name}
                  type="button"
                  onClick={() => setActiveFile(idx)}
                  className="px-3 py-1 rounded-md font-mono text-[11px] transition-colors"
                  style={{
                    background: activeFile === idx ? '#d4a574' : 'rgba(255, 255, 255, 0.05)',
                    color: activeFile === idx ? '#050505' : 'rgba(255, 255, 255, 0.7)',
                    fontWeight: activeFile === idx ? 600 : 400,
                  }}
                >
                  {file.name}
                </button>
              ))}
            </div>

            {/* 3D Canvas Stage */}
            <div className="relative flex-1 bg-[#0b0a10]">
              <Canvas
                camera={{ position: [3.4, 2.4, 3.8], fov: 42 }}
                style={{ width: '100%', height: '100%' }}
                gl={{ antialias: true, alpha: true }}
              >
                <StepScene model={loadedModel} autoRotate={autoRotate} />
              </Canvas>

              {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b0a10]/85 backdrop-blur-sm z-10 pointer-events-none">
                  <div className="w-9 h-9 border-2 border-[#d4a574] border-t-transparent rounded-full animate-spin mb-3" />
                  <span className="font-mono text-xs text-[#d4a574]">
                    Loading & tessellating {currentFile?.name}...
                  </span>
                </div>
              )}

              {error && !loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0b0a10]/90 z-10">
                  <span className="font-mono text-xs text-red-400 mb-2">STEP Render Error</span>
                  <span className="font-sans text-xs text-gray-400">{error}</span>
                </div>
              )}

              <div
                className="absolute bottom-3 left-3 pointer-events-none px-2.5 py-1 rounded"
                style={{
                  background: 'rgba(5, 5, 8, 0.75)',
                  fontFamily: "'GeistMono', 'Fira Code', monospace",
                  fontSize: 10,
                  color: 'rgba(255, 255, 255, 0.5)',
                }}
              >
                Drag to Orbit · Scroll to Zoom · Right-Drag to Pan
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
