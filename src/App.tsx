import React, { useEffect, useMemo, useRef, useState } from "react";
import type { Note } from "./types";
import { pointInRect, rectFromDom } from "./types";
import { loadNotes, saveNotes } from "./storage";
import { clamp, nextZ, pickColor, uid } from "./utils";
import { NoteCard } from "./components/NoteCard";
import { TrashZone } from "./components/TrashZone";

type Draft = { x: number; y: number; w: number; h: number };

const DEFAULT_DRAFT: Draft = { x: 40, y: 40, w: 220, h: 180 };
const BOARD_PADDING = 8;

export default function App() {
  const [notes, setNotes] = useState<Note[]>(() => {
    const restored = loadNotes();
    return restored.length ? restored : [];
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Create note form state
  const [draft, setDraft] = useState<Draft>(DEFAULT_DRAFT);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const trashRef = useRef<HTMLDivElement | null>(null);

  const [trashHot, setTrashHot] = useState(false);

  // Persist
  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  const boardBounds = useMemo(() => {
    const el = boardRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { w: r.width, h: r.height };
  }, [notes.length]); // enough for this small app

  function bringToFront(id: string) {
    setNotes((prev) => {
      const z = nextZ(prev);
      return prev.map((n) => (n.id === id ? { ...n, z } : n));
    });
    setSelectedId(id);
  }

  function createNote() {
    const z = nextZ(notes);
    const i = notes.length;
    setNotes((prev) => [
      ...prev,
      {
        id: uid("note"),
        x: draft.x,
        y: draft.y,
        w: draft.w,
        h: draft.h,
        z,
        color: pickColor(i),
        text: "",
        createdAt: Date.now(),
      },
    ]);
  }

  function clampToBoard(pos: { x: number; y: number }, size: { w: number; h: number }) {
    const el = boardRef.current;
    if (!el) return pos;

    const r = el.getBoundingClientRect();
    const minX = BOARD_PADDING;
    const minY = BOARD_PADDING;
    const maxX = Math.max(minX, r.width - size.w - BOARD_PADDING);
    const maxY = Math.max(minY, r.height - size.h - BOARD_PADDING);
    return { x: clamp(pos.x, minX, maxX), y: clamp(pos.y, minY, maxY) };
  }

  function updateTrashHot(client: { x: number; y: number }) {
    const tz = trashRef.current;
    if (!tz) return false;
    const rect = rectFromDom(tz);
    const hot = pointInRect(client.x, client.y, rect);
    setTrashHot(hot);
    return hot;
  }

  function removeIfDroppedInTrash(noteId: string, client: { x: number; y: number }) {
    const tz = trashRef.current;
    if (!tz) return;
    const rect = rectFromDom(tz);
    const isIn = pointInRect(client.x, client.y, rect);
    if (isIn) {
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      setSelectedId((cur) => (cur === noteId ? null : cur));
    }
    setTrashHot(false);
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__left">
          <h1 className="topbar__title">Sticky Notes</h1>
          <p className="topbar__subtitle">
            Create, move, resize, and delete by dragging to the trash.
          </p>
        </div>

        <form
          className="create"
          onSubmit={(e) => {
            e.preventDefault();
            createNote();
          }}
          aria-label="Create note form"
        >
          <label className="create__field">
            <span>X</span>
            <input
              type="number"
              value={draft.x}
              min={0}
              onChange={(e) => setDraft((d) => ({ ...d, x: Number(e.target.value) }))}
            />
          </label>
          <label className="create__field">
            <span>Y</span>
            <input
              type="number"
              value={draft.y}
              min={0}
              onChange={(e) => setDraft((d) => ({ ...d, y: Number(e.target.value) }))}
            />
          </label>
          <label className="create__field">
            <span>W</span>
            <input
              type="number"
              value={draft.w}
              min={120}
              onChange={(e) => setDraft((d) => ({ ...d, w: Number(e.target.value) }))}
            />
          </label>
          <label className="create__field">
            <span>H</span>
            <input
              type="number"
              value={draft.h}
              min={100}
              onChange={(e) => setDraft((d) => ({ ...d, h: Number(e.target.value) }))}
            />
          </label>
          <button className="create__btn" type="submit">
            + Add note
          </button>
        </form>
      </header>

      <main className="stage">
        <div
          ref={boardRef}
          className="board"
          onPointerDown={() => setSelectedId(null)}
          aria-label="Notes board"
        >
          {notes.map((n) => (
            <div
              key={n.id}
              onPointerDown={(e) => {
                // don't steal focus from note textarea
                if ((e.target as HTMLElement).tagName.toLowerCase() === "textarea") return;
                bringToFront(n.id);
              }}
            >
              <NoteCard
                note={n}
                selected={n.id === selectedId}
                onBringToFront={bringToFront}
                onMove={(id, next, client) => {
                  updateTrashHot(client);
                  setNotes((prev) =>
                    prev.map((note) => {
                      if (note.id !== id) return note;
                      const clamped = clampToBoard(next, { w: note.w, h: note.h });
                      return { ...note, ...clamped };
                    }),
                  );
                }}
                onMoveEnd={(id, client) => {
                  removeIfDroppedInTrash(id, client);
                }}
                onResize={(id, next, client) => {
                  updateTrashHot(client);
                  setNotes((prev) =>
                    prev.map((note) => {
                      if (note.id !== id) return note;
                      // When resizing, clamp position too if the note would overflow.
                      const pos = clampToBoard({ x: note.x, y: note.y }, next);
                      return { ...note, ...pos, ...next };
                    }),
                  );
                }}
                onResizeEnd={(id, client) => {
                  removeIfDroppedInTrash(id, client);
                }}
                onEditText={(id, text) =>
                  setNotes((prev) => prev.map((note) => (note.id === id ? { ...note, text } : note)))
                }
              />
            </div>
          ))}

          <TrashZone ref={trashRef} hot={trashHot} />
        </div>
      </main>

      <footer className="footer">
        <div>Notes: {notes.length}</div>
        <div className="footer__hint">
          Tip: drag the header to move, bottom-right corner to resize. Notes persist in localStorage.
        </div>
      </footer>
    </div>
  );
}
