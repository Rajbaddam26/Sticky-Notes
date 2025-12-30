import React, { useMemo, useRef } from "react";
import type { Note } from "../types";
import { usePointerGesture } from "../hooks/usePointerGesture";

export type NoteCardProps = {
  note: Note;
  selected: boolean;
  onBringToFront: (id: string) => void;

  onMove: (id: string, next: { x: number; y: number }, client: { x: number; y: number }) => void;
  onMoveEnd: (id: string, client: { x: number; y: number }) => void;

  onResize: (id: string, next: { w: number; h: number }, client: { x: number; y: number }) => void;
  onResizeEnd: (id: string, client: { x: number; y: number }) => void;

  onEditText: (id: string, text: string) => void;
};

const MIN_W = 140;
const MIN_H = 120;

export function NoteCard({
  note,
  selected,
  onBringToFront,
  onMove,
  onMoveEnd,
  onResize,
  onResizeEnd,
  onEditText,
}: NoteCardProps) {
  const start = useRef<{ dx: number; dy: number } | null>(null);
  const startSize = useRef<{ w: number; h: number; x0: number; y0: number } | null>(null);

  const moveGesture = usePointerGesture({
    onStart: (e) => {
      onBringToFront(note.id);
      start.current = { dx: e.clientX - note.x, dy: e.clientY - note.y };
    },
    onMove: (e) => {
      const s = start.current;
      if (!s) return;
      onMove(note.id, { x: e.clientX - s.dx, y: e.clientY - s.dy }, { x: e.clientX, y: e.clientY });
    },
    onEnd: (e) => {
      start.current = null;
      onMoveEnd(note.id, { x: e.clientX, y: e.clientY });
    },
  });

  const resizeGesture = usePointerGesture({
    onStart: (e) => {
      onBringToFront(note.id);
      startSize.current = { w: note.w, h: note.h, x0: e.clientX, y0: e.clientY };
    },
    onMove: (e) => {
      const s = startSize.current;
      if (!s) return;
      const dw = e.clientX - s.x0;
      const dh = e.clientY - s.y0;
      onResize(
        note.id,
        { w: Math.max(MIN_W, s.w + dw), h: Math.max(MIN_H, s.h + dh) },
        { x: e.clientX, y: e.clientY },
      );
    },
    onEnd: (e) => {
      startSize.current = null;
      onResizeEnd(note.id, { x: e.clientX, y: e.clientY });
    },
  });

  const style = useMemo<React.CSSProperties>(
    () => ({
      left: note.x,
      top: note.y,
      width: note.w,
      height: note.h,
      zIndex: note.z,
      background: note.color,
    }),
    [note],
  );

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  return (
    <div className={`note ${selected ? "note--selected" : ""}`} style={style} role="group">
      <div
        className="note__header"
        {...moveGesture}
        title="Drag to move"
        aria-label="Drag note"
      >
        <div className="note__title">Sticky</div>
        <button
          className="note__focus"
          type="button"
          onClick={() => textareaRef.current?.focus()}
          title="Focus text"
          aria-label="Focus note text"
        >
          ✎
        </button>
      </div>

      <textarea
        ref={textareaRef}
        className="note__text"
        value={note.text}
        onChange={(e) => onEditText(note.id, e.target.value)}
        placeholder="Type here…"
        spellCheck={false}
      />

      <div className="note__resize" {...resizeGesture} title="Drag to resize" aria-label="Resize note">
        ⤡
      </div>
    </div>
  );
}
