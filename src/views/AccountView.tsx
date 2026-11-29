import { Trash2 } from 'lucide-react';
import type { UserBookmark, UserNote, UserProgress } from '../shared/types';

interface AccountViewProps {
  bookmarks: UserBookmark[];
  notes: UserNote[];
  progress: UserProgress[];
  onRemoveBookmark: (slug: string, title: string, type: string) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  onNavigate: (path: string) => void;
}

export function AccountView({
  bookmarks,
  notes,
  progress,
  onRemoveBookmark,
  onDeleteNote,
  onNavigate,
}: AccountViewProps) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#D4A359]">Personal Research Notebook</p>
        <h1 className="font-serif-display text-4xl font-semibold text-[#ECEBF4]">
          Saved Items, Notes & Learning Progress
        </h1>
        <p className="text-sm text-[#9DA2BE]">
          Persisted across sessions for your ongoing study across traditions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Bookmarks */}
        <section className="lg:col-span-5 space-y-4">
          <h2 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
            Bookmarked Entries ({bookmarks.length})
          </h2>
          {bookmarks.length === 0 ? (
            <p className="text-sm text-[#9DA2BE]">
              No bookmarks saved yet. Open any profile and click Bookmark.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {bookmarks.map((b) => (
                <li
                  key={b.objectSlug}
                  className="p-4 rounded-xl border border-white/10 bg-[#0F1224] flex items-center justify-between gap-3"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/objects/${b.objectSlug}`)}
                      className="text-sm font-medium text-[#ECEBF4] hover:text-[#D4A359] text-left cursor-pointer"
                    >
                      {b.title}
                    </button>
                    <p className="text-xs text-[#9DA2BE] mt-0.5">{b.type}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveBookmark(b.objectSlug, b.title, b.type)}
                    aria-label={`Remove bookmark ${b.title}`}
                    className="p-1.5 text-[#9DA2BE] hover:text-[#D97757] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Learning Path Progress */}
          <div className="pt-4 space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
              Active Learning Paths
            </h2>
            {progress.length === 0 ? (
              <p className="text-sm text-[#9DA2BE]">No paths started yet.</p>
            ) : (
              <ul className="space-y-2.5">
                {progress.map((p) => (
                  <li
                    key={p.pathSlug}
                    className="p-4 rounded-xl border border-white/10 bg-[#0F1224] flex items-center justify-between gap-3"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/paths/${p.pathSlug}`)}
                        className="text-sm font-medium text-[#ECEBF4] hover:text-[#D4A359] cursor-pointer"
                      >
                        {p.pathSlug.replace(/-/g, ' ')}
                      </button>
                      <p className="text-xs font-mono-tabular text-[#9DA2BE] mt-0.5">
                        {p.completedSlugs.length} steps completed
                        {p.quizScore !== undefined ? ` · Quiz: ${p.quizScore}%` : ''}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Study Notes */}
        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
            Personal Study Notes ({notes.length})
          </h2>
          {notes.length === 0 ? (
            <p className="text-sm text-[#9DA2BE]">
              No notes written yet. Add study reflections from any topic profile sidebar.
            </p>
          ) : (
            <div className="space-y-3">
              {notes.map((n) => (
                <article
                  key={n.id}
                  className="p-5 rounded-xl border border-white/10 bg-[#0F1224] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/objects/${n.objectSlug}`)}
                      className="font-serif-display text-xl font-semibold text-[#D4A359] hover:underline cursor-pointer"
                    >
                      {n.objectTitle}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(n.id)}
                      aria-label={`Delete note for ${n.objectTitle}`}
                      className="p-1.5 text-[#9DA2BE] hover:text-[#D97757] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-sm text-[#C6CBE0] leading-relaxed">{n.content}</p>
                  <p className="text-[11px] font-mono-tabular text-[#9DA2BE]">
                    Updated {new Date(n.updatedAt).toLocaleDateString()}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
