import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNotes } from './hooks/useNotes.js';
import SearchBar from './components/SearchBar.jsx';
import FilterTabs from './components/FilterTabs.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import EmptyState from './components/EmptyState.jsx';
import NoteCard from './components/NoteCard.jsx';
import NoteForm from './components/NoteForm.jsx';
import FloatingActionButton from './components/FloatingActionButton.jsx';
import ExportImport from './components/ExportImport.jsx';

const THEME_KEY = 'notes-app-theme';
/** Notes updated within this window count as "Recent" */
const RECENT_MS = 7 * 24 * 60 * 60 * 1000;

function getInitialTheme() {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored === 'dark';
  } catch {
    /* ignore */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export default function App() {
  const {
    notes,
    addNote,
    updateNote,
    deleteNote,
    toggleFavorite,
    reorderNotes,
    exportJson,
    importJson,
  } = useNotes();

  const [dark, setDark] = useState(() =>
    typeof window === 'undefined' ? false : getInitialTheme()
  );

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [editingNote, setEditingNote] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [exitingId, setExitingId] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      /* ignore */
    }
  }, [dark]);

  const toggleTheme = useCallback(() => setDark((d) => !d), []);

  const filteredNotes = useMemo(() => {
    let list = [...notes];
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) || n.description.toLowerCase().includes(q)
      );
    }
    if (filter === 'favorites') {
      list = list.filter((n) => n.favorite);
    } else if (filter === 'recent') {
      const cutoff = Date.now() - RECENT_MS;
      list = list.filter((n) => new Date(n.updatedAt).getTime() >= cutoff);
    }
    list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    return list;
  }, [notes, search, filter]);

  const openCreate = useCallback(() => {
    setFormMode('create');
    setEditingNote(null);
    setFormOpen(true);
  }, []);

  const openEdit = useCallback((note) => {
    setFormMode('edit');
    setEditingNote(note);
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    setFormOpen(false);
    setEditingNote(null);
  }, []);

  const handleSave = useCallback(
    (payload) => {
      if (formMode === 'edit' && editingNote) {
        updateNote(editingNote.id, payload);
      } else {
        addNote(payload);
      }
    },
    [formMode, editingNote, updateNote, addNote]
  );

  const handleDelete = useCallback(
    (id) => {
      setExitingId(id);
      window.setTimeout(() => {
        deleteNote(id);
        setExitingId(null);
      }, 240);
    },
    [deleteNote]
  );

  const handleExport = useCallback(() => {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notes-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [exportJson]);

  const handleImportFile = useCallback(
    (json) => {
      try {
        importJson(json);
      } catch (e) {
        alert(e instanceof Error ? e.message : 'Could not import notes.');
      }
    },
    [importJson]
  );

  const onDragStart = useCallback((e, id) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
    setDragId(id);
  }, []);

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e, targetId) => {
      e.preventDefault();
      const fromId = dragId || e.dataTransfer.getData('text/plain');
      if (!fromId || fromId === targetId) {
        setDragId(null);
        return;
      }
      const ids = filteredNotes.map((n) => n.id);
      const from = ids.indexOf(fromId);
      const to = ids.indexOf(targetId);
      if (from < 0 || to < 0) {
        setDragId(null);
        return;
      }
      const next = [...ids];
      next.splice(from, 1);
      next.splice(to, 0, fromId);
      reorderNotes(next);
      setDragId(null);
    },
    [dragId, filteredNotes, reorderNotes]
  );

  const onDragEnd = useCallback(() => setDragId(null), []);

  const hasAnyNotes = notes.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 pb-28 dark:from-slate-950 dark:to-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:py-5">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Notes</h1>
            <span className="hidden rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200 sm:inline">
              Local
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ExportImport onExport={handleExport} onImportFile={handleImportFile} />
            <ThemeToggle dark={dark} onToggle={toggleTheme} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <SearchBar value={search} onChange={setSearch} />
          <FilterTabs active={filter} onChange={setFilter} />
        </div>

        {!hasAnyNotes && (
          <div className="mt-8">
            <EmptyState hasAnyNotes={false} filter={filter} search={search} />
          </div>
        )}

        {hasAnyNotes && filteredNotes.length === 0 && (
          <div className="mt-8">
            <EmptyState hasAnyNotes filter={filter} search={search} />
          </div>
        )}

        {filteredNotes.length > 0 && (
          <ul className="notes-scroll mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredNotes.map((note) => (
              <li key={note.id} className="list-none">
                <NoteCard
                  note={note}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                  onToggleFavorite={toggleFavorite}
                  isDragging={dragId === note.id}
                  onDragStart={(e) => onDragStart(e, note.id)}
                  onDragOver={onDragOver}
                  onDrop={(e) => onDrop(e, note.id)}
                  onDragEnd={onDragEnd}
                  exiting={exitingId === note.id}
                />
              </li>
            ))}
          </ul>
        )}
      </main>

      <FloatingActionButton onClick={openCreate} />

      <NoteForm
        open={formOpen}
        mode={formMode}
        initial={editingNote}
        onSave={handleSave}
        onClose={closeForm}
      />
    </div>
  );
}
