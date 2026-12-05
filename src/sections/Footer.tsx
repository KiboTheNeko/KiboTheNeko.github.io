import { footerConfig, navigationConfig, siteConfig } from '../config';

export default function Footer() {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer
      id="footer"
      style={{
        padding: '80px 48px 40px',
        background: '#050505',
        position: 'relative',
        zIndex: 2,
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Top row */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between" style={{ marginBottom: 24 }}>
          <a
            href="#hero"
            onClick={(e) => handleClick(e, '#hero')}
            className="flex items-center gap-3 no-underline"
            style={{ marginBottom: '16px', textDecoration: 'none' }}
          >
            <img
              src={siteConfig.logoUrl}
              alt="Kibo Electronics Logo"
              style={{
                height: 32,
                width: 32,
                objectFit: 'contain',
                filter: 'drop-shadow(0 0 6px rgba(192, 132, 252, 0.7))',
              }}
            />
            <span
              style={{
                fontFamily: "'GeistMono', 'Fira Code', monospace",
                fontSize: 15,
                fontWeight: 600,
                color: '#ffffff',
                letterSpacing: '0.08em',
              }}
            >
              {siteConfig.brandName}
            </span>
          </a>

          <div className="flex flex-wrap items-center" style={{ gap: 32 }}>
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
        </div>

        {/* Divider */}
        <div className="divider-line" style={{ margin: '24px 0' }} />

        {/* Bottom row */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between" style={{ gap: 16 }}>
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 300,
              fontSize: 12,
              color: 'rgba(255, 255, 255, 0.3)',
            }}
          >
            {footerConfig.copyright}
          </span>

          <div className="flex items-center" style={{ gap: 24 }}>
            {footerConfig.bottomLinks.map((link) => (
              <span
                key={link.label}
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 300,
                  fontSize: 12,
                  color: 'rgba(255, 255, 255, 0.3)',
                }}
              >
                {link.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
