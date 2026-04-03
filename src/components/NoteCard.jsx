/**
 * Single note card with favorite, edit/delete, drag handle, and timestamps.
 */
function formatShort(iso) {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export default function NoteCard({
  note,
  onEdit,
  onDelete,
  onToggleFavorite,
  isDragging,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  exiting,
}) {
  const accent = note.colorTag || '#6366f1';

  return (
    <article
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={`group relative flex flex-col rounded-2xl border border-slate-200 border-l-4 bg-white p-4 shadow-sm transition dark:border-slate-700 dark:bg-slate-800/90 ${
        exiting ? 'note-card-exit' : 'note-card-enter'
      } ${isDragging ? 'dragging' : 'hover:-translate-y-0.5 hover:shadow-lg'} `}
      style={{ borderLeftColor: accent }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-semibold text-slate-900 dark:text-white">{note.title || 'Untitled'}</h3>
          <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">
            {note.description ? (
              note.description
            ) : (
              <span className="italic text-slate-400">No description</span>
            )}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <button
            type="button"
            onClick={() => onToggleFavorite(note.id)}
            className="rounded-lg p-1.5 text-lg transition hover:bg-amber-50 dark:hover:bg-slate-700"
            aria-label={note.favorite ? 'Remove from favorites' : 'Add to favorites'}
            title="Favorite"
          >
            {note.favorite ? '⭐' : '☆'}
          </button>
          <span className="cursor-grab select-none text-xs text-slate-400" title="Drag to reorder">
            ⋮⋮
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
        <span title="Created">Created: {formatShort(note.createdAt)}</span>
        <span title="Last edited">Edited: {formatShort(note.updatedAt)}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onEdit(note)}
          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(note.id)}
          className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-900/40"
        >
          Delete
        </button>
      </div>
    </article>
  );
}
