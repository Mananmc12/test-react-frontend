import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'notes-app-v1';

/** @typedef {{ id: string, title: string, description: string, favorite: boolean, colorTag: string, createdAt: string, updatedAt: string, order: number }} Note */

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveToStorage(notes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

/**
 * Notes CRUD, persistence, reorder, and import/export helpers.
 */
export function useNotes() {
  const [notes, setNotes] = useState(loadFromStorage);

  useEffect(() => {
    saveToStorage(notes);
  }, [notes]);

  const addNote = useCallback((payload) => {
    const now = new Date().toISOString();
    setNotes((prev) => {
      const minOrder = prev.length
        ? Math.min(...prev.map((n) => n.order ?? 0))
        : 0;
      const note = {
        id: crypto.randomUUID(),
        title: payload.title.trim(),
        description: payload.description.trim(),
        favorite: Boolean(payload.favorite),
        colorTag: payload.colorTag || '#6366f1',
        createdAt: now,
        updatedAt: now,
        order: minOrder - 1,
      };
      return [note, ...prev];
    });
  }, []);

  const updateNote = useCallback((id, payload) => {
    const now = new Date().toISOString();
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              title: payload.title.trim(),
              description: payload.description.trim(),
              favorite: Boolean(payload.favorite),
              colorTag: payload.colorTag || n.colorTag,
              updatedAt: now,
            }
          : n
      )
    );
  }, []);

  const deleteNote = useCallback((id) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const toggleFavorite = useCallback((id) => {
    const now = new Date().toISOString();
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, favorite: !n.favorite, updatedAt: now } : n
      )
    );
  }, []);

  /**
   * Reorder after drag-drop. `orderedIds` is the new order of the visible subset;
   * notes not listed keep their relative order after the reordered block.
   */
  const reorderNotes = useCallback((orderedIds) => {
    setNotes((prev) => {
      const byId = new Map(prev.map((n) => [n.id, { ...n }]));
      const reordered = orderedIds.map((id, i) => {
        const n = byId.get(id);
        return n ? { ...n, order: i } : null;
      }).filter(Boolean);
      const inSet = new Set(orderedIds);
      const rest = prev
        .filter((n) => !inSet.has(n.id))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((n, i) => ({ ...n, order: orderedIds.length + i }));
      return [...reordered, ...rest];
    });
  }, []);

  const replaceAll = useCallback((nextNotes) => {
    setNotes(Array.isArray(nextNotes) ? nextNotes : []);
  }, []);

  const exportJson = useCallback(() => {
    return JSON.stringify(notes, null, 2);
  }, [notes]);

  const importJson = useCallback((json) => {
    const data = JSON.parse(json);
    if (!Array.isArray(data)) throw new Error('Invalid format: expected array');
    const normalized = data.map((item, i) => ({
      id: typeof item.id === 'string' ? item.id : crypto.randomUUID(),
      title: String(item.title ?? ''),
      description: String(item.description ?? ''),
      favorite: Boolean(item.favorite),
      colorTag: typeof item.colorTag === 'string' ? item.colorTag : '#6366f1',
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
      order: typeof item.order === 'number' ? item.order : i,
    }));
    setNotes(normalized);
  }, []);

  return {
    notes,
    setNotes,
    addNote,
    updateNote,
    deleteNote,
    toggleFavorite,
    reorderNotes,
    replaceAll,
    exportJson,
    importJson,
  };
}
