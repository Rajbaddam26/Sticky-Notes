import { useCallback, useRef } from "react";

/**
 * Small helper for pointer-driven gestures (drag/resize).
 * Uses pointer capture to keep receiving move/up events even if the pointer leaves the element.
 * See: MDN Element.setPointerCapture() (pointer events). 
 */
export type GestureHandlers = {
  onStart: (e: PointerEvent) => void;
  onMove: (e: PointerEvent) => void;
  onEnd: (e: PointerEvent) => void;
};

export function usePointerGesture(handlers: GestureHandlers) {
  const activePointerId = useRef<number | null>(null);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      // Only primary button.
      if (e.button !== 0) return;
      const el = e.currentTarget;
      activePointerId.current = e.pointerId;

      // Stop text selection and native drags while interacting.
      e.preventDefault();
      e.stopPropagation();

      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Some browsers may throw in edge cases; gesture still works with window listeners.
      }

      handlers.onStart(e.nativeEvent);
    },
    [handlers],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (activePointerId.current !== e.pointerId) return;
      handlers.onMove(e.nativeEvent);
    },
    [handlers],
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (activePointerId.current !== e.pointerId) return;
      activePointerId.current = null;
      handlers.onEnd(e.nativeEvent);
    },
    [handlers],
  );

  const onPointerCancel = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (activePointerId.current !== e.pointerId) return;
      activePointerId.current = null;
      handlers.onEnd(e.nativeEvent);
    },
    [handlers],
  );

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
}
