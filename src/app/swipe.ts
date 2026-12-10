"use client";

import { useRef, type PointerEvent, type MouseEvent } from "react";

// Where a flick would coast to (iOS scroll deceleration, 0.998/ms): a quick flick dismisses even over a short distance.
const project = (v: number) => v * 0.998 / (1 - 0.998); // v in px/ms
const rubberband = (x: number, d: number) => (x * d * 0.55) / (d + 0.55 * Math.abs(x));
const SETTLE = "cubic-bezier(0.32, 0.72, 0, 1)";
// Critically damped feel with a touch of overshoot: only used after a drag, when the card carried momentum.
const BOUNCE = "linear(0, .157 4.5%, .5 10.7%, .797 17.1%, .957 23.6%, 1.035 30.4%, 1.058 37.5%, 1.05 45%, 1.027 53.5%, 1.008 63%, .998 75%, 1)";
const INTERACTIVE = "button, input, select, a, textarea";

/**
 * Swipe left to dismiss. While the finger is down the element follows it 1:1 (direct transform writes,
 * no React state) and the card behind it (previous sibling, `.peek`) grows toward the front.
 * On release the projected landing point decides: fly off at the release speed, or spring back.
 * The next recipe then rises from the peek position. Vertical drags stay native scrolling (touch-action: pan-y).
 */
export function useSwipeLeft(onDismiss: () => void) {
  const el = useRef<HTMLElement | null>(null);
  const drag = useRef<{ id: number; x0: number; y0: number; dx: number; t: number; v: number; on: boolean } | null>(null);
  const moved = useRef(false);
  const pending = useRef<ReturnType<typeof setTimeout>>(undefined);

  const set = (x: number, transition = "none") => {
    const node = el.current!;
    node.style.transition = transition;
    node.style.transform = x ? `translateX(${x}px) rotate(${(x * 0.03).toFixed(2)}deg)` : "";
    const peek = node.previousElementSibling as HTMLElement | null;
    if (peek?.classList.contains("peek")) {
      const p = Math.min(1, Math.abs(x) / 200);
      peek.style.transition = transition;
      peek.style.transform = `translateY(${10 - 10 * p}px) scale(${0.95 + 0.05 * p})`;
      peek.style.opacity = String(0.55 + 0.45 * p);
    }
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
      const x = raw > 0 ? rubberband(raw, el.current!.offsetWidth) : raw; // soft wall to the right: nothing lives there
      const dt = e.timeStamp - d.t;
      if (dt > 0) d.v = (x - d.dx) / dt;
      d.dx = x; d.t = e.timeStamp;
      set(x);
    },
    onPointerUp(e: PointerEvent) {
      const d = drag.current;
      drag.current = null;
      delete el.current!.dataset.dragging;
      if (!d?.on) return;
      const width = el.current!.offsetWidth;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (e.timeStamp - d.t > 90) d.v = 0; // finger rested before lifting: no momentum
      if (d.dx + project(d.v) < -width * 0.5) {
        navigator.vibrate?.(8);
        if (reduce) { set(0); onDismiss(); return; }
        const remaining = width * 1.2 + d.dx;
        const ms = Math.min(320, Math.max(160, remaining / Math.max(-d.v, 1.4))); // leave at the speed it was thrown
        set(-width * 1.2, `transform ${ms}ms cubic-bezier(0.2, 0.7, 0.3, 1), opacity ${ms}ms ease`);
        pending.current = setTimeout(() => {
          onDismiss();
          // The next recipe is the card that was waiting behind: it rises from the peek position.
          const node = el.current;
          if (!node) return; // no next recipe: the card is gone, the "no match" screen took its place
          node.style.transition = "none";
          node.style.transform = "translateY(10px) scale(0.95)";
          requestAnimationFrame(() => requestAnimationFrame(() => set(0, `transform 440ms ${SETTLE}, opacity 300ms ease`)));
        }, ms);
      } else {
        set(0, reduce ? "none" : `transform 520ms ${BOUNCE}, opacity 300ms ease`);
      }
    },
    onPointerCancel() {
      drag.current = null;
      delete el.current!.dataset.dragging;
      set(0, `transform 440ms ${SETTLE}, opacity 300ms ease`);
    },
    // A drag that ends over a checkbox label must not tick it.
    onClickCapture(e: MouseEvent) {
      if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false; }
    },
  };
}
