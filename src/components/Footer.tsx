import { OrnamentDivider } from '../themes/Ornaments';
import { THEMES } from '../themes/themes';
import { useAppStore } from '../store/useAppStore';

interface FooterProps {
  onNavigate: (path: string) => void;
  showDivider?: boolean;
}

export function Footer({ onNavigate, showDivider = false }: FooterProps) {
  const activeThemeId = useAppStore((s) => s.activeThemeId);
  const theme = THEMES[activeThemeId];

  return (
    <footer className="relative z-10 w-full mt-12">
      {showDivider && <OrnamentDivider type={theme.ornament} label={theme.label} />}
      <div className="border-t border-[var(--rule)]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="ep-label text-[var(--muted)]">
            EP—0001 · Eternal Philosophy
          </p>
          <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-7">
            <a
              href="/methodology"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/methodology');
              }}
              className="ep-label text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
            >
              Methodology
            </a>
            <a
              href="/sources"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/sources');
              }}
              className="ep-label text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
            >
              Sources
            </a>
            <a
              href="/contribute"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contribute');
              }}
              className="ep-label text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
            >
              Contribute
            </a>
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/about');
              }}
              className="ep-label text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
            >
              Contact
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
