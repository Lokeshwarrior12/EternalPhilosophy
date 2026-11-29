import { useEffect, useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { BrandStarMark } from '../themes/Ornaments';
import { LAYOUT_TOKENS } from '../themes/tokens';

interface TopBarProps {
  currentPath: string;
  scrollY: number;
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
}

export function TopBar({
  currentPath,
  scrollY,
  onNavigate,
  onOpenSearch,
}: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = scrollY > LAYOUT_TOKENS.topBarScrollThresholdPx;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleNav = (path: string) => {
    setMobileOpen(false);
    if (path === '#civilizations') {
      if (currentPath === '/' || currentPath === '') {
        document.getElementById('civilizations')?.scrollIntoView({ behavior: 'smooth' });
      } else {
        onNavigate('/#civilizations');
      }
      return;
    }
    onNavigate(path);
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:px-4 focus:py-2 focus:rounded-[2px] focus:bg-[var(--accent)] focus:text-[#080A12] focus:text-xs focus:font-semibold"
      >
        Skip to content
      </a>

      <header
        className={`fixed top-0 left-0 right-0 z-50 h-[72px] transition-all duration-500 ${
          scrolled || currentPath.startsWith('/philosophy-room')
            ? 'glass border-b border-[var(--rule)]'
            : 'bg-gradient-to-b from-[#07080F]/85 via-[#07080F]/45 to-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-full flex items-center justify-between gap-6">
          {/* Left: Armillary monogram + ETERNAL PHILOSOPHY */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="inline-flex items-center gap-3 text-[var(--ink)] hover:text-[var(--accent)] transition-colors shrink-0"
          >
            <BrandStarMark className="w-7 h-7 text-[var(--accent)]" />
            <span className="font-mono-tabular text-[12px] sm:text-[13px] font-medium tracking-[0.22em] uppercase whitespace-nowrap">
              Eternal Philosophy
            </span>
          </a>

          {/* Right: Clean single-line text links + hairline Cmd+K search */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-3.5 xl:gap-5">
            {[
              { label: 'Philosophy Room', path: '/philosophy-room', match: (p: string) => p.startsWith('/philosophy-room') },
              { label: 'Wisdom Tree', path: '/wisdom-tree', match: (p: string) => p.startsWith('/wisdom-tree') },
              { label: 'Thinkers', path: '/thinkers', match: (p: string) => p.startsWith('/thinkers') },
              { label: 'Explore', path: '/explore', match: (p: string) => p.startsWith('/explore') },
              { label: 'Books', path: '/books', match: (p: string) => p.startsWith('/books') },
              { label: 'Illustrations', path: '/illustrations', match: (p: string) => p.startsWith('/illustrations') },
              { label: 'Integrity Lab', path: '/integrity-lab', match: (p: string) => p.startsWith('/integrity-lab') },
              { label: 'Civilizations', path: '#civilizations', match: (p: string) => p.startsWith('/civilizations') },
            ].map((item) => {
              const active = item.match(currentPath);
              return (
                <a
                  key={item.label}
                  href={item.path === '#civilizations' ? '/#civilizations' : item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.path);
                  }}
                  className={`relative py-1 text-[13.5px] xl:text-[14px] font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[var(--accent)]'
                      : 'text-[var(--ink)]/85 hover:text-[var(--accent)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-px bg-[var(--accent)]"
                    />
                  )}
                </a>
              );
            })}

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Open global search (Cmd+K)"
              title="Search (⌘K)"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[2px] border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-mono-tabular text-[12px] tracking-[0.12em] uppercase whitespace-nowrap">
                ⌘K
              </span>
            </button>
          </nav>

          {/* Mobile / Tablet controls */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Open global search"
              className="w-9 h-9 rounded-[2px] border border-[var(--rule)] inline-flex items-center justify-center text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="w-9 h-9 rounded-[2px] border border-[var(--rule)] inline-flex items-center justify-center text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-[65] flex flex-col justify-center items-start gap-4 px-8 overflow-y-auto py-16"
          style={{ backgroundColor: 'var(--bg)' }}
        >
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close mobile menu"
            className="absolute top-5 right-5 w-10 h-10 rounded-[2px] border border-[var(--rule)] flex items-center justify-center text-[var(--ink)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <p className="ep-label text-[var(--accent)] mb-2">EP—0001 · Index</p>
          {[
            { label: 'Universe Home', path: '/' },
            { label: 'The Tree of Human Wisdom', path: '/wisdom-tree' },
            { label: 'The Philosophy Room (3D)', path: '/philosophy-room' },
            { label: 'Global Thinkers (250+)', path: '/thinkers' },
            { label: 'Explore Library', path: '/explore' },
            { label: 'Visual Book Studio', path: '/books' },
            { label: 'Living Illustrations', path: '/illustrations' },
            { label: 'Knowledge Integrity Lab', path: '/integrity-lab' },
            { label: 'Knowledge Graph', path: '/graph' },
            { label: 'Guided Journeys', path: '/paths' },
            { label: 'Civilizations', path: '#civilizations' },
            { label: 'Sacred Texts', path: '/texts' },
            { label: 'About & Methodology', path: '/about' },
          ].map((item) => (
            <a
              key={item.label}
              href={item.path === '#civilizations' ? '/#civilizations' : item.path}
              onClick={(e) => {
                e.preventDefault();
                handleNav(item.path);
              }}
              className="font-display text-2xl sm:text-3xl text-[var(--ink)] hover:text-[var(--accent)] transition-colors border-b border-[var(--rule)] w-full pb-2"
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </>
  );
}
