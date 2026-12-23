import './StickyNote.css';

/**
 * StickyNote - a yellow note that is exactly as big as its text.
 *
 * Give it a changing `key` (for example the active preset id) and it plays a
 * small "stuck on" animation each time the note changes.
 *
 * Props
 *   children - the note text
 */
export default function StickyNote({ children }) {
  return (
    <aside className="sticky-note" aria-live="polite">
      {children}
    </aside>
  );
}
