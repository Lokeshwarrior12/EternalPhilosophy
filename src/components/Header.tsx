import { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
}

const PRIMARY_NAV = [
  { label: 'Explore', path: '/explore' },
  { label: 'Texts', path: '/texts' },
  { label: 'Questions', path: '/questions' },
  { label: 'Atlas', path: '/atlas' },
  { label: 'Paths', path: '/paths' },
];

export function Header({ currentPath, onNavigate, onOpenSearch }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) =>
    currentPath === path || (path !== '/' && currentPath.startsWith(`${path}/`));

  return (
    <header className="border-b border-white/10 bg-[#080912]/95 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
            setMobileOpen(false);
          }}
          className="font-serif-display text-xl sm:text-2xl font-semibold tracking-tight text-[#ECEBF4] hover:text-[#D4A359] transition-colors whitespace-nowrap shrink-0"
        >
          Eternal Philosophy
        </a>

        {/* Zone 2: 5 clean single-line nav links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {PRIMARY_NAV.map((item) => {
            const active = isActive(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.path);
                }}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b ${
                  active
                    ? 'text-[#D4A359] border-[#D4A359]'
                    : 'text-[#C6CBE0] border-transparent hover:text-[#ECEBF4] hover:border-white/30'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile drawer button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-lg hover:bg-[#E0B36B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Search</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 text-[#C6CBE0] hover:text-[#ECEBF4] border border-white/10 rounded-lg cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/10 bg-[#0B0E1D] px-4 py-3 flex flex-wrap gap-3"
        >
          {PRIMARY_NAV.map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
                setMobileOpen(false);
              }}
              className={`px-3 py-2 text-sm rounded-md whitespace-nowrap shrink-0 ${
                isActive(item.path)
                  ? 'bg-[#D4A359]/15 text-[#D4A359] font-medium'
                  : 'text-[#C6CBE0] hover:text-[#ECEBF4]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

const WORKSPACE_LINKS = [
  { label: 'Knowledge Graph', path: '/graph' },
  { label: 'Timeline', path: '/timeline' },
  { label: 'Compare Ideas', path: '/compare' },
  { label: 'Quote Archive', path: '/quotes' },
  { label: 'Contribute', path: '/contribute' },
  { label: 'Saved & Notes', path: '/account' },
  { label: 'Methodology', path: '/methodology' },
];

export function WorkspaceBar({
  currentPath,
  onNavigate,
}: {
  currentPath: string;
  onNavigate: (path: string) => void;
}) {
  return (
    <div className="border-b border-white/8 bg-[#0C0F1F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-2 overflow-x-auto">
        {WORKSPACE_LINKS.map((link) => {
          const active =
            currentPath === link.path ||
            (link.path === '/methodology' && currentPath === '/about');
          return (
            <button
              key={link.path}
              type="button"
              onClick={() => onNavigate(link.path)}
              className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#1A1F3C] text-[#D4A359] font-medium'
                  : 'text-[#9DA2BE] hover:text-[#ECEBF4] hover:bg-white/5'
              }`}
            >
              {link.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
