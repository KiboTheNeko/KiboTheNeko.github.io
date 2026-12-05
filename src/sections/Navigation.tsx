import { useEffect, useState } from 'react';
import { siteConfig, navigationConfig } from '../config';

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between transition-all duration-500"
        style={{
          height: 80,
          padding: '0 48px',
          backgroundColor: scrolled ? 'rgba(5, 5, 5, 0.9)' : 'transparent',
          backdropFilter: scrolled ? 'blur(8px)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(255, 255, 255, 0.05)' : 'none',
        }}
      >
        <a
          href="#hero"
          onClick={(e) => handleClick(e, '#hero')}
          className="text-white no-underline flex items-center gap-3 group"
          style={{
            textDecoration: 'none',
          }}
        >
          <img
            src={siteConfig.logoUrl}
            alt="Kibo Electronics Logo"
            style={{
              height: 36,
              width: 36,
              objectFit: 'contain',
              filter: 'drop-shadow(0 0 6px rgba(192, 132, 252, 0.8))',
            }}
          />
          <span
            style={{
              fontFamily: "'GeistMono', 'Fira Code', monospace",
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: '0.08em',
              color: '#ffffff',
            }}
          >
            {siteConfig.brandName}
          </span>
        </a>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center" style={{ gap: 32 }}>
          {navigationConfig.links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleClick(e, link.href)}
              className="nav-link"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* CTA */}
        <a
          href="#contact"
          onClick={(e) => handleClick(e, '#contact')}
          className="nav-link hidden md:inline-block"
        >
          {navigationConfig.ctaText}
        </a>

        {/* Mobile hamburger */}
        <button
          className="md:hidden flex flex-col justify-center items-center"
          style={{ gap: 5, background: 'none', border: 'none', cursor: 'pointer', padding: 8 }}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <span
            style={{
              width: 24,
              height: 1,
              background: '#ffffff',
              transition: 'all 0.3s ease',
              transform: mobileOpen ? 'rotate(45deg) translateY(6px)' : 'none',
            }}
          />
          <span
            style={{
              width: 24,
              height: 1,
              background: '#ffffff',
              transition: 'all 0.3s ease',
              opacity: mobileOpen ? 0 : 1,
            }}
          />
          <span
            style={{
              width: 24,
              height: 1,
              background: '#ffffff',
              transition: 'all 0.3s ease',
              transform: mobileOpen ? 'rotate(-45deg) translateY(-6px)' : 'none',
            }}
          />
        </button>
      </nav>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col items-center justify-center md:hidden"
          style={{
            background: 'rgba(5, 5, 5, 0.98)',
            backdropFilter: 'blur(12px)',
          }}
        >
          {navigationConfig.links.map((link, i) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleClick(e, link.href)}
              style={{
                fontFamily: "'GeistMono', 'Fira Code', monospace",
                fontSize: 24,
                fontWeight: 400,
                color: '#ffffff',
                textDecoration: 'none',
                letterSpacing: '0.02em',
                marginBottom: 32,
                opacity: 0,
                animation: `fadeInUp 0.4s ease ${i * 0.08}s forwards`,
              }}
              onMouseEnter={(e) => { (e.target as HTMLElement).style.color = '#d4a574'; }}
              onMouseLeave={(e) => { (e.target as HTMLElement).style.color = '#ffffff'; }}
            >
              {link.label}
            </a>
          ))}
          <style>{`
            @keyframes fadeInUp {
              from { opacity: 0; transform: translateY(20px); }
              to { opacity: 1; transform: translateY(0); }
            }
          `}</style>
        </div>
      )}
    </>
  );
}
