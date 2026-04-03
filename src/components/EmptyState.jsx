/**
 * Friendly empty state when there are no notes or no matches.
 */
export default function EmptyState({ hasAnyNotes, filter, search }) {
  const noMatch = hasAnyNotes && (search || filter !== 'all');

  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 px-6 py-16 text-center dark:border-slate-600 dark:bg-slate-900/40">
      <div className="mb-4 text-5xl opacity-90" aria-hidden>
        {noMatch ? '🔎' : '📝'}
      </div>
      <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
        {noMatch ? 'No notes match' : 'No notes yet'}
      </h2>
      <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
        {noMatch
          ? 'Try a different search or filter, or clear the search box.'
          : 'Tap the + button to create your first note. Everything is saved locally in your browser.'}
      </p>
    </div>
  );
}
