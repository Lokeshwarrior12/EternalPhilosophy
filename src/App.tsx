import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './lib/api';
import { KNOWLEDGE_DOMAINS } from './data/domains';
import { CIVILIZATIONS, getCivilizationBySlug, type CivilizationSpec } from './data/civilizations';
import { useAppStore } from './store/useAppStore';
import { THEMES } from './themes/themes';
import { MOTION_TOKENS } from './themes/tokens';
import { useReducedMotion } from './hooks/useDeviceCapabilities';
import { useLenisSmoothScroll, useScrollProgress, useThemeSync } from './hooks/useMotionAndScroll';
import type {
  BookUserState,
  Domain,
  KnowledgeObject,
  LibraryEntry,
  Region,
  SourceRecord,
  UserBookmark,
  UserNote,
  UserProgress,
} from './shared/types';
import type { TreeLayerKind, TreeSelection } from './shared/wisdomTreeTypes';
import { TopBar } from './components/TopBar';
import { Footer } from './components/Footer';
import { SearchPalette } from './components/SearchPalette';
import { FilmGrainVignette } from './components/FilmGrainVignette';
import { CustomCursor } from './components/CustomCursor';
import { TransitionOverlay } from './transitions/TransitionOverlay';
import { LostStarChartSvg } from './themes/Ornaments';
import { AboutView } from './views/AboutView';
import { AccountView } from './views/AccountView';
import { AtlasView } from './views/AtlasView';
import { BookStudioView } from './views/BookStudioView';
import { BooksLibraryView } from './views/BooksLibraryView';
import { CivilizationView } from './views/CivilizationView';
import { CompareView } from './views/CompareView';
import { ContributeView } from './views/ContributeView';
import { DomainView } from './views/DomainView';
import { ExploreView } from './views/ExploreView';
import { GraphView } from './views/GraphView';
import { HomeView } from './views/HomeView';
import { IntegrityLabView } from './views/IntegrityLabView';
import { LearningPathsView } from './views/LearningPathsView';
import { LivingIllustrationsView } from './views/LivingIllustrationsView';
import { PhilosophyRoomView } from './views/PhilosophyRoomView';
import { ProfileView } from './views/ProfileView';
import { QuestionExplorerView } from './views/QuestionExplorerView';
import { QuotesView } from './views/QuotesView';
import { SearchView } from './views/SearchView';
import { ThinkersEncyclopediaView } from './views/ThinkersEncyclopediaView';
import { TimelineView } from './views/TimelineView';
import { TopicExplorerPageView } from './views/TopicExplorerPageView';
import { VerseReaderView } from './views/VerseReaderView';
import { WisdomTreeView } from './views/WisdomTreeView';

interface RouteState {
  pathname: string;
  search: URLSearchParams;
  hash: string;
}

function readLocation(): RouteState {
  return {
    pathname: window.location.pathname || '/',
    search: new URLSearchParams(window.location.search),
    hash: window.location.hash || '',
  };
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => readLocation());
  const [searchOpen, setSearchOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const [domains, setDomains] = useState<Domain[]>([]);
  const [libraries, setLibraries] = useState<LibraryEntry[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [sources, setSources] = useState<SourceRecord[]>([]);
  const [allObjects, setAllObjects] = useState<KnowledgeObject[]>([]);

  const [bookmarks, setBookmarks] = useState<UserBookmark[]>([]);
  const [notes, setNotes] = useState<UserNote[]>([]);
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [bookStates, setBookStates] = useState<Record<string, BookUserState>>({});
  const [bootLoading, setBootLoading] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);

  const reducedMotion = useReducedMotion();
  const { scrollY } = useScrollProgress();
  const setTheme = useAppStore((s) => s.setTheme);
  const startTransition = useAppStore((s) => s.startTransition);
  const clearTransition = useAppStore((s) => s.clearTransition);
  const transitionTimerRef = useRef<number[]>([]);

  useLenisSmoothScroll();
  useThemeSync();

  const applyRouteTheme = useCallback(
    (pathname: string) => {
      if (pathname.startsWith('/civilizations/')) {
        const slug = pathname.replace('/civilizations/', '').split('/')[0];
        const civ = getCivilizationBySlug(slug);
        if (civ) {
          setTheme(civ.themeId, null);
          setAnnouncement(`Entered ${civ.name}`);
          return;
        }
      }
      if (pathname.startsWith('/domains/')) {
        const slug = pathname.replace('/domains/', '').split('/')[0];
        const dom = KNOWLEDGE_DOMAINS.find((d) => d.slug === slug);
        if (dom) {
          setTheme('cosmos', dom.accent);
          setAnnouncement(`Opened ${dom.title} domain`);
          return;
        }
      }
      setTheme('cosmos', null);
      setAnnouncement(pathname === '/' ? 'Eternal Philosophy Home' : `Navigated to ${pathname}`);
    },
    [setTheme]
  );

  const navigate = useCallback(
    (to: string) => {
      const url = new URL(to, window.location.origin);
      window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
      const next = readLocation();
      setRoute(next);
      applyRouteTheme(next.pathname);
      if (url.hash) {
        const targetId = url.hash.replace('#', '');
        window.setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [applyRouteTheme]
  );

  const enterCivilization = useCallback(
    (civ: CivilizationSpec, origin: { x: number; y: number }) => {
      transitionTimerRef.current.forEach((t) => window.clearTimeout(t));
      transitionTimerRef.current = [];

      const theme = THEMES[civ.themeId];
      const targetPath = `/civilizations/${civ.slug}`;

      startTransition({
        type: theme.transition,
        targetTheme: civ.themeId,
        targetPath,
        originX: origin.x,
        originY: origin.y,
      });

      const swapDelay = reducedMotion ? 140 : 620;
      const endDelay = reducedMotion
        ? MOTION_TOKENS.reducedTransitionMs + 40
        : MOTION_TOKENS.durationTransitionMs;

      const t1 = window.setTimeout(() => {
        window.history.pushState({}, '', targetPath);
        const next = readLocation();
        setRoute(next);
        applyRouteTheme(next.pathname);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }, swapDelay);

      const t2 = window.setTimeout(() => {
        clearTransition();
      }, endDelay);

      transitionTimerRef.current.push(t1, t2);
    },
    [applyRouteTheme, clearTransition, reducedMotion, startTransition]
  );

  useEffect(() => {
    applyRouteTheme(route.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const next = readLocation();
      setRoute(next);
      applyRouteTheme(next.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [applyRouteTheme]);

  // Cmd+K / Ctrl+K shortcut for global SearchPalette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const loadCatalog = useCallback(async () => {
    setBootLoading(true);
    setBootError(null);
    const [taxRes, objRes, meRes] = await Promise.allSettled([
      api.getTaxonomy(),
      api.getObjects(),
      api.getMe(),
    ]);

    let fatalError: string | null = null;
    if (taxRes.status === 'fulfilled') {
      setDomains(taxRes.value.domains);
      setLibraries(taxRes.value.libraries);
      setRegions(taxRes.value.regions);
      setSources(taxRes.value.sources);
    } else {
      fatalError =
        taxRes.reason instanceof Error
          ? taxRes.reason.message
          : 'Unable to load archive taxonomy.';
    }

    if (objRes.status === 'fulfilled') {
      setAllObjects(objRes.value.items);
    } else if (!fatalError) {
      fatalError =
        objRes.reason instanceof Error
          ? objRes.reason.message
          : 'Unable to load archive catalog.';
    }

    if (meRes.status === 'fulfilled') {
      setBookmarks(meRes.value.bookmarks);
      setNotes(meRes.value.notes);
      setProgress(meRes.value.progress);
      setBookStates(meRes.value.bookStates ?? {});
    }

    setBootError(fatalError);
    setBootLoading(false);
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const handleToggleBookmark = async (slug: string, title: string, type: string) => {
    const res = await api.toggleBookmark({ objectSlug: slug, title, type });
    setBookmarks(res.bookmarks);
  };

  const handleSaveNote = async (slug: string, title: string, content: string) => {
    const res = await api.saveNote({ objectSlug: slug, objectTitle: title, content });
    setNotes(res.notes);
  };

  const handleDeleteNote = async (id: string) => {
    const res = await api.deleteNote(id);
    setNotes(res.notes);
  };

  const handleSaveProgress = async (
    pathSlug: string,
    completedSlug?: string,
    quizScore?: number
  ) => {
    const res = await api.saveProgress({ pathSlug, completedSlug, quizScore });
    setProgress((prev) => {
      const idx = prev.findIndex((p) => p.pathSlug === pathSlug);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = res.progress;
        return next;
      }
      return [...prev, res.progress];
    });
  };

  const handleSaveBookState = async (
    slug: string,
    patch: Partial<Omit<BookUserState, 'bookSlug' | 'updatedAt'>>
  ) => {
    const res = await api.saveBookState(slug, patch);
    setBookStates((prev) => ({ ...prev, [slug]: res.state }));
  };

  const { pathname, search } = route;
  const isFullBleedHeroRoute =
    pathname === '/' ||
    pathname === '' ||
    pathname === '/philosophy-room' ||
    pathname === '/wisdom-tree' ||
    pathname.startsWith('/civilizations/') ||
    pathname.startsWith('/domains/');

  const renderMain = () => {
    if (bootLoading && !isFullBleedHeroRoute) {
      return (
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-24">
          <p className="font-display text-2xl text-[var(--accent)]">
            Loading Eternal Philosophy...
          </p>
        </div>
      );
    }

    if (pathname === '/' || pathname === '') {
      return (
        <HomeView
          onNavigate={navigate}
          onEnterCivilization={enterCivilization}
        />
      );
    }

    if (pathname.startsWith('/civilizations/')) {
      const slug = pathname.replace('/civilizations/', '').split('/')[0];
      const civ = getCivilizationBySlug(slug);
      if (civ) {
        return (
          <CivilizationView
            civilization={civ}
            onNavigate={navigate}
            onEnterCivilization={enterCivilization}
          />
        );
      }
    }

    if (pathname.startsWith('/domains/')) {
      const slug = pathname.replace('/domains/', '').split('/')[0];
      const dom = KNOWLEDGE_DOMAINS.find((d) => d.slug === slug);
      if (dom) {
        return (
          <DomainView
            domain={dom}
            allObjects={allObjects}
            regions={regions}
            onNavigate={navigate}
          />
        );
      }
    }

    if (pathname === '/search') {
      return (
        <SearchView
          initialQuery={search.get('q') || ''}
          allObjects={allObjects}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/explore/topic') {
      return (
        <TopicExplorerPageView
          initialTopic={search.get('q') || 'Consciousness'}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/philosophy-room') {
      return <PhilosophyRoomView onNavigate={navigate} />;
    }

    if (pathname === '/wisdom-tree') {
      const nodeId = search.get('node');
      const nodeKind = search.get('kind') as TreeLayerKind | null;
      const initialSelection: TreeSelection | null =
        nodeId && nodeKind ? { id: nodeId, kind: nodeKind } : null;
      return (
        <WisdomTreeView
          initialSelection={initialSelection}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/thinkers') {
      return (
        <ThinkersEncyclopediaView
          initialQuery={search.get('q') || ''}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/illustrations') {
      return <LivingIllustrationsView onNavigate={navigate} />;
    }

    if (pathname === '/integrity-lab') {
      return <IntegrityLabView onNavigate={navigate} />;
    }

    if (pathname === '/explore' || pathname === '/concepts') {
      const defaultType = pathname === '/concepts' ? 'concept' : 'all';
      return (
        <ExploreView
          domains={domains}
          libraries={libraries}
          regions={regions}
          initialDomain={search.get('domain') || 'all'}
          initialRegion={search.get('region') || 'all'}
          initialType={defaultType}
          initialQuery={search.get('q') || ''}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/atlas' || pathname.startsWith('/atlas/region/')) {
      const regionSlug = pathname.startsWith('/atlas/region/')
        ? pathname.replace('/atlas/region/', '')
        : undefined;
      return <AtlasView initialRegionSlug={regionSlug} onNavigate={navigate} />;
    }

    if (pathname === '/texts' || pathname.startsWith('/texts/')) {
      const slug = pathname.startsWith('/texts/')
        ? pathname.replace('/texts/', '').split('/')[0]
        : undefined;
      return <VerseReaderView selectedSlug={slug} onNavigate={navigate} />;
    }

    if (pathname === '/books') {
      return <BooksLibraryView bookStates={bookStates} onNavigate={navigate} />;
    }

    if (pathname.startsWith('/books/')) {
      const slug = pathname.replace('/books/', '').split('/')[0] ?? '';
      return (
        <BookStudioView
          slug={slug}
          titleHint={search.get('title') || undefined}
          authorHint={search.get('author') || undefined}
          savedState={bookStates[slug]}
          onSaveBookState={handleSaveBookState}
          onNavigate={navigate}
        />
      );
    }

    if (
      pathname.startsWith('/objects/') ||
      pathname.startsWith('/thinkers/') ||
      pathname.startsWith('/concepts/') ||
      pathname.startsWith('/theories/')
    ) {
      const slug = pathname.split('/')[2] ?? '';
      const existingNote = notes.find((n) => n.objectSlug === slug)?.content ?? '';
      const isBookmarked = bookmarks.some((b) => b.objectSlug === slug);
      const isKnownObject = allObjects.some((o) => o.slug === slug);
      return (
        <ProfileView
          slug={slug}
          isKnownObject={isKnownObject}
          isBookmarked={isBookmarked}
          existingNote={existingNote}
          onToggleBookmark={handleToggleBookmark}
          onSaveNote={handleSaveNote}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/questions' || pathname.startsWith('/questions/')) {
      const qParam = search.get('q') || 'What is consciousness?';
      return <QuestionExplorerView initialQuestion={qParam} onNavigate={navigate} />;
    }

    if (pathname === '/graph') {
      return (
        <GraphView
          centerSlug={search.get('center') || undefined}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/timeline') {
      return <TimelineView domains={domains} onNavigate={navigate} />;
    }

    if (pathname === '/compare') {
      const idsParam = search.get('ids');
      const initialSlugs = idsParam
        ? idsParam.split(',').filter(Boolean)
        : ['advaita-vedanta', 'dvaita-vedanta'];
      return (
        <CompareView
          allObjects={allObjects}
          initialSlugs={initialSlugs}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/quotes') {
      return <QuotesView onNavigate={navigate} />;
    }

    if (pathname === '/paths' || pathname.startsWith('/paths/')) {
      const slug = pathname.startsWith('/paths/')
        ? pathname.replace('/paths/', '')
        : undefined;
      return (
        <LearningPathsView
          selectedSlug={slug}
          progressList={progress}
          onSaveProgress={handleSaveProgress}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/contribute') {
      return <ContributeView domains={domains} regions={regions} />;
    }

    if (pathname === '/account') {
      return (
        <AccountView
          bookmarks={bookmarks}
          notes={notes}
          progress={progress}
          onRemoveBookmark={handleToggleBookmark}
          onDeleteNote={handleDeleteNote}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/about' || pathname === '/methodology' || pathname === '/sources') {
      return <AboutView libraries={libraries} sources={sources} />;
    }

    return (
      <div className="max-w-3xl mx-auto px-5 py-24 text-center flex flex-col items-center space-y-6">
        <LostStarChartSvg className="w-48 h-48 text-[var(--accent)] opacity-85" />
        <p className="ep-label text-[var(--accent)]">EP—404 · Uncharted Coordinate</p>
        <h1 className="font-display text-4xl sm:text-5xl font-normal text-[var(--ink)]">
          This idea has not been charted yet.
        </h1>
        <p className="text-sm text-[var(--muted)] max-w-[42ch]">
          The coordinate you requested does not appear in this catalog. Return to the main observatory or step into one of the nine cultural worlds.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {CIVILIZATIONS.slice(0, 4).map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => navigate(`/civilizations/${c.slug}`)}
              className="px-4 py-2 rounded-[2px] border border-[var(--rule)] text-xs font-mono-tabular text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer transition-colors"
            >
              {c.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-6 py-2.5 text-xs font-mono-tabular uppercase tracking-[0.14em] bg-[var(--ink)] text-[var(--void)] rounded-[2px] hover:bg-[var(--accent)] transition-colors cursor-pointer"
        >
          Return to Observatory
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      <TopBar
        currentPath={pathname}
        scrollY={scrollY}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main
        id="main-content"
        className={`flex-1 ${isFullBleedHeroRoute ? '' : 'pt-20'}`}
      >
        {bootError && !isFullBleedHeroRoute && (
          <div
            role="alert"
            className="max-w-7xl mx-auto px-5 sm:px-8 pt-4"
          >
            <div className="p-3.5 rounded-xl border border-[#D97757]/50 bg-[#D97757]/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#F4C4B6]">
              <span>Catalog sync issue: {bootError}</span>
              <button
                type="button"
                onClick={() => void loadCatalog()}
                className="px-3 py-1.5 rounded bg-[#E3B55B] text-[#05060B] font-semibold cursor-pointer"
              >
                Retry Sync
              </button>
            </div>
          </div>
        )}
        {renderMain()}
      </main>

      <Footer
        onNavigate={navigate}
        showDivider={pathname.startsWith('/civilizations/')}
      />

      <SearchPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
        allObjects={allObjects}
      />

      <FilmGrainVignette />
      <CustomCursor />
      <TransitionOverlay />
    </div>
  );
}
