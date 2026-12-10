"use client";

import { useRef, type PointerEvent, type MouseEvent } from "react";

const FLING = 0.5; // px/ms (500 px/s): a quick flick dismisses even over a short distance
const INTERACTIVE = "button, input, select, a, textarea";

/**
 * Swipe left to dismiss. While the finger is down the element follows it 1:1 (direct transform writes,
 * no React state); on release it flies off at the release speed or snaps back fast.
 * Vertical drags stay native scrolling (touch-action: pan-y in CSS).
 */
export function useSwipeLeft(onDismiss: () => void) {
  const el = useRef<HTMLElement | null>(null);
  const drag = useRef<{ id: number; x0: number; y0: number; dx: number; t: number; v: number; on: boolean } | null>(null);
  const moved = useRef(false);
  const pending = useRef<ReturnType<typeof setTimeout>>(undefined);

  const set = (x: number, transition = "none") => {
    const node = el.current!;
    node.style.transition = transition;
    node.style.transform = x ? `translateX(${x}px)` : "";
  };

  return {
    ref: el,
    onPointerDown(e: PointerEvent) {
      if (e.button !== 0 || (e.target as Element).closest(INTERACTIVE)) return;
      clearTimeout(pending.current); // caught mid-dismiss: it is the user's again
      // Catch a card mid-flight: continue from where it currently is.
      const current = new DOMMatrix(getComputedStyle(el.current!).transform).m41;
      set(current);
      drag.current = { id: e.pointerId, x0: e.clientX - current, y0: e.clientY, dx: current, t: e.timeStamp, v: 0, on: false };
      moved.current = false;
    },
    onPointerMove(e: PointerEvent) {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const raw = e.clientX - d.x0;
      if (!d.on) {
        // Lock to horizontal only once it's clearly a sideways drag.
        if (Math.abs(raw) < 10 || Math.abs(raw) < Math.abs(e.clientY - d.y0)) return;
        d.on = moved.current = true;
        el.current!.setPointerCapture(e.pointerId);
        // A mouse drag would otherwise select text, and the next press on that selection starts native drag-and-drop.
        el.current!.dataset.dragging = "";
        getSelection()?.removeAllRanges();
      }
      const x = raw > 0 ? raw * 0.2 : raw; // rubber-band to the right: nothing lives there
      const dt = e.timeStamp - d.t;
      if (dt > 0) d.v = (x - d.dx) / dt;
      d.dx = x; d.t = e.timeStamp;
      set(x);
    },
    onPointerUp() {
      const d = drag.current;
      drag.current = null;
      delete el.current!.dataset.dragging;
      if (!d?.on) return;
      const width = el.current!.offsetWidth;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (d.dx < -width * 0.4 || (d.v < -FLING && d.dx < -20)) {
        if (reduce) { set(0); onDismiss(); return; }
        const remaining = width + d.dx;
        const ms = Math.min(300, Math.max(120, remaining / Math.max(-d.v, 1.5))); // leave at the speed it was thrown
        set(-width * 1.1, `transform ${ms}ms cubic-bezier(0.2, 0.8, 0.4, 1)`);
        pending.current = setTimeout(() => {
          onDismiss();
          set(24); // next recipe slides in from the right, the opposite side
          requestAnimationFrame(() => requestAnimationFrame(() => set(0, "transform 200ms cubic-bezier(0.165, 0.84, 0.44, 1)")));
        }, ms);
      } else {
        set(0, reduce ? "none" : "transform 200ms cubic-bezier(0.165, 0.84, 0.44, 1)");
      }
    },
    onPointerCancel() {
      drag.current = null;
      delete el.current!.dataset.dragging;
      set(0, "transform 200ms ease-out");
    },
    // A drag that ends over a checkbox label must not tick it.
    onClickCapture(e: MouseEvent) {
      if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false; }
    },
  };
}
