# Sticky Notes (React + TypeScript)

Implements a desktop-first sticky notes board:

- Create a new note of a specified size at a specified position.
- Move notes by dragging the header.
- Resize notes by dragging the bottom-right handle.
- Remove notes by dragging and releasing over the trash zone.
- Bonus: edit text, bring to front (auto), persist to localStorage.

## Getting started

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
npm run preview
```

## Architecture (short)

The UI is split into a **Board** (single source of truth for note state) and presentational **NoteCard** components. Notes live in React state in `App.tsx`; each note is a plain typed object (`Note`) containing position, size, z-index, color, and text. This makes rendering deterministic and keeps interactions easy to reason about (move/resize are pure state updates keyed by `id`).

Interactions are implemented with **Pointer Events** rather than the native HTML drag-and-drop API. Each draggable/resize handle uses a small hook (`usePointerGesture`) that captures the pointer (`setPointerCapture`) so move/up events keep firing even if the cursor leaves the element. This results in smooth, predictable drag/resize behavior across Chrome/Firefox/Edge. During interactions we also call `preventDefault` to avoid accidental text selection.

Deletion is done by comparing the current pointer position against the trash zone’s DOM rect (via `getBoundingClientRect`). While dragging/resizing we update a `trashHot` flag for visual feedback; on pointer-up, if the drop point is inside the trash rect, the note is removed from state. Notes are persisted via `localStorage` (`storage.ts`) so they restore on reload.
