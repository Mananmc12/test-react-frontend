/**
 * Sticky floating action button to add a new note.
 */
export default function FloatingActionButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fab-animate fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-light text-white shadow-lg transition hover:scale-110 hover:bg-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-400/50 active:scale-95 md:bottom-8 md:right-8 md:h-16 md:w-16"
      aria-label="Add new note"
      title="New note"
    >
      +
    </button>
  );
}
