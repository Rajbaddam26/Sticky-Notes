import React, { forwardRef } from "react";

export const TrashZone = forwardRef<HTMLDivElement, { hot: boolean }>(function TrashZone(
  { hot },
  ref,
) {
  return (
    <div ref={ref} className={`trash ${hot ? "trash--hot" : ""}`} aria-label="Trash zone">
      <div className="trash__icon" aria-hidden>
        🗑️
      </div>
      <div className="trash__label">{hot ? "Release to delete" : "Drag here to delete"}</div>
    </div>
  );
});
