import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Image as ImageIcon,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { api } from '../../lib/api';
import type {
  DiscoveredImageCategory,
  DiscoveredImageItem,
  ImageDiscoveryResult,
  MediaEntityType,
} from '../../shared/types';

interface VisualMuseumGalleryProps {
  query: string;
  entityType?: MediaEntityType;
  author?: string;
  lightMode?: boolean;
  compact?: boolean;
  sectionTitle?: string;
  preloadedItems?: DiscoveredImageItem[];
  onMediaLoaded?: (result: ImageDiscoveryResult) => void;
}

const CATEGORY_LABELS: Record<DiscoveredImageCategory, string> = {
  portrait: 'Portraits & Photos',
  manuscript: 'Manuscripts & Pages',
  book_cover: 'Book Editions',
  place: 'Historical Places & Monuments',
  diagram_artwork: 'Artworks & Diagrams',
  artifact: 'Archival Artifacts',
};

export function VisualMuseumGallery({
  query,
  entityType = 'topic',
  author,
  lightMode = false,
  compact = false,
  sectionTitle = 'Historical Visual Archive & Authentic Media',
  preloadedItems,
  onMediaLoaded,
}: VisualMuseumGalleryProps) {
  const [result, setResult] = useState<ImageDiscoveryResult | null>(null);
  const [loading, setLoading] = useState(!preloadedItems);
  const [activeCategory, setActiveCategory] = useState<DiscoveredImageCategory | 'all'>('all');
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const onMediaLoadedRef = useRef(onMediaLoaded);
  onMediaLoadedRef.current = onMediaLoaded;

  useEffect(() => {
    if (preloadedItems) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setActiveCategory('all');
    setBrokenIds({});
    api
      .discoverMedia({ query, entityType, author })
      .then((res) => {
        if (!active) return;
        setResult(res);
        onMediaLoadedRef.current?.(res);
      })
      .catch(() => {
        if (!active) return;
        setResult(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, entityType, author, preloadedItems]);

  const allItems = useMemo(() => {
    const raw = preloadedItems ?? result?.items ?? [];
    return raw.filter((item) => !brokenIds[item.id]);
  }, [preloadedItems, result, brokenIds]);

  const availableCategories = useMemo(() => {
    const set = new Set<DiscoveredImageCategory>();
    for (const item of allItems) {
      set.add(item.category);
    }
    return Array.from(set);
  }, [allItems]);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return allItems;
    return allItems.filter((item) => item.category === activeCategory);
  }, [allItems, activeCategory]);

  const activeLightboxItem =
    lightboxIdx !== null && filteredItems[lightboxIdx] ? filteredItems[lightboxIdx] : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
        setZoomed(false);
      } else if (e.key === 'ArrowRight') {
        setZoomed(false);
        setLightboxIdx((i) => (i === null ? null : (i + 1) % filteredItems.length));
      } else if (e.key === 'ArrowLeft') {
        setZoomed(false);
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filteredItems.length]);

  const borderCol = lightMode ? 'border-[#DFD8CA]' : 'border-white/12';
  const panelBg = lightMode ? 'bg-[#F3EFE6]' : 'bg-[#0F1224]';
  const cardBg = lightMode ? 'bg-[#FBF9F5]' : 'bg-[#080912]/90';
  const headingCol = lightMode ? 'text-[#1C1917]' : 'text-[#ECEBF4]';
  const mutedCol = lightMode ? 'text-[#57534E]' : 'text-[#9DA2BE]';
  const accentCol = lightMode ? 'text-[#8A5A19]' : 'text-[#E3B55B]';
  const activeTab = lightMode
    ? 'bg-[#8A5A19] text-[#FBF9F5] border-[#8A5A19] font-semibold'
    : 'bg-[#E3B55B] text-[#05060B] border-[#E3B55B] font-semibold';
  const idleTab = lightMode
    ? 'bg-[#FBF9F5] text-[#44403C] border-[#DFD8CA] hover:border-[#8A5A19]'
    : 'bg-[#080912] text-[#C6CBE0] border-white/12 hover:border-[#E3B55B]/60';

  return (
    <section
      aria-label={sectionTitle}
      className={`rounded-2xl border p-5 sm:p-7 space-y-5 ${borderCol} ${panelBg}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className={`text-xs font-medium ${accentCol}`}>
            Authenticated Public Archives · Wikipedia, Wikimedia Commons & Open Library
          </p>
          <h2 className={`font-serif-display ${compact ? 'text-2xl' : 'text-3xl'} font-semibold mt-1 ${headingCol}`}>
            {sectionTitle}
          </h2>
        </div>

        {allItems.length > 0 && (
          <p className={`text-xs font-mono-tabular ${mutedCol}`}>
            {filteredItems.length} archival {filteredItems.length === 1 ? 'record' : 'records'}
          </p>
        )}
      </div>

      {availableCategories.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter visual archive by category">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
              activeCategory === 'all' ? activeTab : idleTab
            }`}
          >
            All ({allItems.length})
          </button>
          {availableCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                activeCategory === cat ? activeTab : idleTab
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className={`h-52 rounded-xl border ${borderCol} ${cardBg} animate-pulse`} />
          ))}
        </div>
      )}

      {!loading && filteredItems.length === 0 && (
        <div className={`p-5 rounded-xl border ${borderCol} ${cardBg} flex items-center gap-3`}>
          <ImageIcon className={`w-5 h-5 shrink-0 ${mutedCol}`} aria-hidden="true" />
          <p className={`text-xs sm:text-sm ${mutedCol}`}>
            {result?.fallbackNotice ||
              'No public-domain or open-licensed archival photographs were returned for this entry. Use the verified library search links below to inspect museum collections directly.'}
          </p>
        </div>
      )}

      {!loading && filteredItems.length > 0 && (
        <div
          className={`grid gap-4 ${
            compact
              ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          }`}
        >
          {filteredItems.map((item, idx) => (
            <figure
              key={item.id}
              className={`rounded-xl border overflow-hidden flex flex-col justify-between transition-colors ${borderCol} ${cardBg}`}
            >
              <button
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setLightboxIdx(idx);
                }}
                aria-label={`Inspect archival image: ${item.title}`}
                className="group relative block w-full aspect-[4/3] overflow-hidden bg-black/20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E3B55B]"
              >
                <img
                  src={item.thumbUrl || item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  onError={() =>
                    setBrokenIds((prev) => ({
                      ...prev,
                      [item.id]: true,
                    }))
                  }
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-2 right-2 w-8 h-8 rounded-lg bg-[#05060B]/75 text-[#ECEBF4] inline-flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>

              <figcaption className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <p className={`text-[11px] font-medium ${accentCol}`}>
                    {CATEGORY_LABELS[item.category]} · {item.sourceName}
                  </p>
                  <h3 className={`text-xs sm:text-sm font-semibold leading-snug line-clamp-2 ${headingCol}`}>
                    {item.title}
                  </h3>
                  <p className={`text-[11px] line-clamp-2 leading-relaxed ${mutedCol}`}>
                    {item.description}
                  </p>
                </div>

                <div className={`pt-2 border-t ${borderCol} flex items-center justify-between gap-2 text-[11px]`}>
                  <span className={`truncate ${mutedCol}`} title={item.attribution}>
                    {item.creator}
                  </span>
                  <a
                    href={item.sourcePageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 shrink-0 font-medium hover:underline ${accentCol}`}
                  >
                    <span>Source</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {/* Accessible Fullscreen Image Lightbox */}
      {activeLightboxItem && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Image inspection: ${activeLightboxItem.title}`}
          className="fixed inset-0 z-[95] bg-[#05060B]/92 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8"
        >
          <div className="flex items-center justify-between gap-4 text-[#ECEBF4]">
            <div className="min-w-0">
              <p className="text-xs text-[#E3B55B]">
                {CATEGORY_LABELS[activeLightboxItem.category]} · {activeLightboxItem.sourceName} ·{' '}
                {lightboxIdx + 1} of {filteredItems.length}
              </p>
              <h3 className="font-serif-display text-lg sm:text-2xl font-semibold truncate">
                {activeLightboxItem.title}
              </h3>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? 'Zoom out image' : 'Zoom in image'}
                className="p-2.5 rounded-lg border border-white/15 bg-white/5 text-[#ECEBF4] hover:border-[#E3B55B] cursor-pointer"
              >
                {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxIdx(null);
                  setZoomed(false);
                }}
                aria-label="Close image viewer"
                className="p-2.5 rounded-lg border border-white/15 bg-white/5 text-[#ECEBF4] hover:border-[#E3B55B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative flex-1 min-h-0 flex items-center justify-center my-4 overflow-auto">
            {filteredItems.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setLightboxIdx((lightboxIdx - 1 + filteredItems.length) % filteredItems.length);
                }}
                aria-label="Previous image"
                className="absolute left-1 sm:left-3 z-10 p-3 rounded-full bg-[#0B0E1E]/85 border border-white/15 text-[#ECEBF4] hover:border-[#E3B55B] cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <img
              src={activeLightboxItem.imageUrl}
              alt={activeLightboxItem.title}
              className={`max-h-full rounded-lg transition-transform duration-300 ${
                zoomed ? 'scale-150 cursor-zoom-out' : 'max-w-full object-contain cursor-zoom-in'
              }`}
              onClick={() => setZoomed((z) => !z)}
            />

            {filteredItems.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setLightboxIdx((lightboxIdx + 1) % filteredItems.length);
                }}
                aria-label="Next image"
                className="absolute right-1 sm:right-3 z-10 p-3 rounded-full bg-[#0B0E1E]/85 border border-white/15 text-[#ECEBF4] hover:border-[#E3B55B] cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="max-w-4xl mx-auto w-full rounded-xl border border-white/15 bg-[#0F1224]/95 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[#ECEBF4]">
            <div className="space-y-1 text-xs">
              <p className="text-[#D6D9EC] leading-relaxed">{activeLightboxItem.description}</p>
              <p className="text-[#9DA2BE]">
                Creator: {activeLightboxItem.creator} · License: {activeLightboxItem.license}
              </p>
            </div>
            <a
              href={activeLightboxItem.sourcePageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#E3B55B] text-[#05060B] hover:bg-[#EBC273] shrink-0"
            >
              <span>Open Original Source</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
