import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { KNOWLEDGE_DOMAINS } from '../data/domains';
import { CIVILIZATIONS } from '../data/civilizations';
import type { KnowledgeObject } from '../shared/types';
import { api } from '../lib/api';

interface SearchPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
  allObjects?: KnowledgeObject[];
}

interface GroupedResultItem {
  group: 'Domains' | 'Civilizations' | 'Thinkers' | 'Texts' | 'Concepts' | 'Question Explorer';
  label: string;
  sublabel: string;
  native?: string;
  path: string;
}

export function SearchPalette({
  open,
  onClose,
  onNavigate,
  allObjects = [],
}: SearchPaletteProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [remoteSuggestions, setRemoteSuggestions] = useState<
    { slug: string; title: string; titleNative?: string; type: string; periodLabel: string }[]
  >([]);

  useEffect(() => {
    if (!open) return;
    setActiveIndex(0);
    setTimeout(() => inputRef.current?.focus(), 40);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const timer = setTimeout(() => {
      api
        .suggest(query)
        .then((res) => {
          if (active) setRemoteSuggestions(res.suggestions);
        })
        .catch(() => {
          if (active) setRemoteSuggestions([]);
        });
    }, 100);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, open]);

  const results = useMemo<GroupedResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    const items: GroupedResultItem[] = [];

    if (q) {
      items.push({
        group: 'Question Explorer',
        label: `Explore Topic & Internet Resources: "${query.trim()}"`,
        sublabel: 'Multi-depth AI guide, conceptual map & verified external links',
        path: `/explore/topic?q=${encodeURIComponent(query.trim())}`,
      });
      items.push({
        group: 'Question Explorer',
        label: `Ask Question Explorer: "${query.trim()}"`,
        sublabel: 'Multi-tradition & scientific evidence synthesis',
        path: `/questions?q=${encodeURIComponent(query.trim())}`,
      });
    }

    const domainHits = KNOWLEDGE_DOMAINS.filter(
      (d) =>
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.descriptor.toLowerCase().includes(q)
    ).slice(0, q ? 4 : 3);
    for (const d of domainHits) {
      items.push({
        group: 'Domains',
        label: `${d.index} · ${d.title}`,
        sublabel: d.descriptor,
        path: `/domains/${d.slug}`,
      });
    }

    const civHits = CIVILIZATIONS.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.descriptor.toLowerCase().includes(q) ||
        c.nativeName.toLowerCase().includes(q)
    ).slice(0, q ? 4 : 3);
    for (const c of civHits) {
      items.push({
        group: 'Civilizations',
        label: c.name,
        sublabel: c.descriptor,
        native: c.nativeName,
        path: `/civilizations/${c.slug}`,
      });
    }

    // Group KnowledgeObjects into Thinkers, Texts, Concepts
    const sourcePool =
      query.trim() && remoteSuggestions.length > 0
        ? remoteSuggestions
        : allObjects.map((o) => ({
            slug: o.slug,
            title: o.title,
            titleNative: o.titleNative,
            type: o.type,
            periodLabel: o.periodLabel,
          }));

    const thinkers = sourcePool.filter((o) => o.type === 'thinker').slice(0, 3);
    const texts = sourcePool.filter((o) => o.type === 'text').slice(0, 3);
    const concepts = sourcePool
      .filter((o) => o.type !== 'thinker' && o.type !== 'text')
      .slice(0, 4);

    for (const t of thinkers) {
      items.push({
        group: 'Thinkers',
        label: t.title,
        sublabel: t.periodLabel,
        native: t.titleNative,
        path: `/objects/${t.slug}`,
      });
    }
    for (const tx of texts) {
      items.push({
        group: 'Texts',
        label: tx.title,
        sublabel: tx.periodLabel,
        native: tx.titleNative,
        path: `/objects/${tx.slug}`,
      });
    }
    for (const c of concepts) {
      items.push({
        group: 'Concepts',
        label: c.title,
        sublabel: `${c.type} · ${c.periodLabel}`,
        native: c.titleNative,
        path: `/objects/${c.slug}`,
      });
    }

    return items;
  }, [query, remoteSuggestions, allObjects]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) =>
          results.length ? (i - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter') {
        const chosen = results[activeIndex];
        if (chosen) {
          e.preventDefault();
          onNavigate(chosen.path);
          onClose();
        } else if (query.trim()) {
          e.preventDefault();
          onNavigate(`/search?q=${encodeURIComponent(query.trim())}`);
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, onNavigate, results, activeIndex, query]);

  if (!open) return null;

  const groups: GroupedResultItem['group'][] = [
    'Question Explorer',
    'Domains',
    'Civilizations',
    'Thinkers',
    'Texts',
    'Concepts',
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Knowledge Search"
      className="fixed inset-0 z-[75] flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/72 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass w-full max-w-[660px] rounded-[2px] shadow-2xl overflow-hidden"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 94%, transparent)',
          backdropFilter: 'blur(16px) saturate(130%)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--rule)]">
          <Search className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
          <label htmlFor="global-search-input" className="sr-only">
            Ask anything or search domains, civilizations, thinkers, texts, concepts
          </label>
          <input
            id="global-search-input"
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search thinkers, texts, domains, or ask: What is consciousness?"
            className="w-full bg-transparent text-sm sm:text-base text-[var(--ink)] placeholder-[var(--muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search modal"
            className="p-1.5 text-[var(--muted)] hover:text-[var(--ink)] rounded-[2px] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-3 space-y-4">
          {groups.map((groupName) => {
            const groupItems = results.filter((r) => r.group === groupName);
            if (groupItems.length === 0) return null;
            return (
              <div key={groupName}>
                <p className="ep-label px-3 pb-1.5 text-[var(--muted)]">{groupName}</p>
                <ul className="space-y-0.5">
                  {groupItems.map((item) => {
                    const flatIdx = results.indexOf(item);
                    const isSelected = flatIdx === activeIndex;
                    return (
                      <li key={`${item.group}-${item.path}-${item.label}`}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() => {
                            onNavigate(item.path);
                            onClose();
                          }}
                          className={`w-full text-left px-3 py-2.5 rounded-[2px] flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[var(--accent)]/15 text-[var(--ink)] border-l-2 border-[var(--accent)]'
                              : 'hover:bg-white/5 text-[var(--ink)]/90'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium truncate">{item.label}</span>
                              {item.native && (
                                <span className="font-native text-xs text-[var(--accent)] shrink-0">
                                  {item.native}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[var(--muted)] truncate mt-0.5">
                              {item.sublabel}
                            </p>
                          </div>
                          <ArrowRight
                            className="w-4 h-4 text-[var(--accent)] shrink-0"
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}

          {query.trim() && (
            <div className="border-t border-[var(--rule)] pt-2.5 px-2 flex items-center justify-between">
              <span className="text-xs text-[var(--muted)]">Use ↑ ↓ arrows and Enter</span>
              <button
                type="button"
                onClick={() => {
                  onNavigate(`/search?q=${encodeURIComponent(query.trim())}`);
                  onClose();
                }}
                className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Open Full Search Page →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
