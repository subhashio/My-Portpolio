"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { MirrorContext, isMobile, useHero, useSite } from "./site-context";

type Rect = { x: number; y: number; w: number; h: number };
type Handle = "move" | "topLeft" | "bottomRight";

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Keeps the lens usable: never tiny, never dragged fully out of reach. */
function fit({ x, y, w, h }: Rect): Rect {
  const { innerWidth, innerHeight } = window;
  const width = Math.max(160, Math.min(w, innerWidth));
  const height = Math.max(110, Math.min(h, innerHeight));
  return {
    w: width,
    h: height,
    x: clamp(x, 80 - width, innerWidth - 80),
    y: clamp(y, 0, innerHeight - 60),
  };
}

function startRect(): Rect {
  const w = Math.min(560, window.innerWidth * 0.6);
  const h = Math.min(400, window.innerHeight * 0.5);
  return { w, h, x: (window.innerWidth - w) / 2, y: window.innerHeight * 0.26 };
}

/** A movable, resizable window onto a dark copy of the site (passed as children). */
export function Lens({ children }: { children: ReactNode }) {
  const { closeLens, goFullDark } = useSite();
  const { personaTick } = useHero();
  const [openedAtTick] = useState(personaTick);
  const pageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef<HTMLSpanElement>(null);
  const rect = useRef<Rect>({ x: 0, y: 0, w: 0, h: 0 });
  const drag = useRef<{ handle: Handle; x: number; y: number; from: Rect; moved: boolean } | null>(
    null,
  );
  const justDragged = useRef(false);

  const place = useCallback((next: Rect) => {
    const r = fit(next);
    rect.current = r;
    const right = window.innerWidth - r.x - r.w;
    const bottom = window.innerHeight - r.y - r.h;
    if (pageRef.current) {
      pageRef.current.style.clipPath = `inset(${r.y}px ${right}px ${bottom}px ${r.x}px round 10px)`;
    }
    if (frameRef.current) {
      Object.assign(frameRef.current.style, {
        left: `${r.x}px`,
        top: `${r.y}px`,
        width: `${r.w}px`,
        height: `${r.h}px`,
      });
    }
    if (sizeRef.current) {
      sizeRef.current.textContent = `${Math.round(r.w)} × ${Math.round(r.h)}`;
    }
  }, []);

  useLayoutEffect(() => place(startRect()), [place]);

  useEffect(() => {
    const onMove = (event: globalThis.PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = event.clientX - d.x;
      const dy = event.clientY - d.y;
      if (!d.moved) {
        if (Math.hypot(dx, dy) <= 5) return;
        d.moved = true;
        document.body.classList.add("lensdrag");
      }
      const { x, y, w, h } = d.from;
      if (d.handle === "move") place({ x: x + dx, y: y + dy, w, h });
      else if (d.handle === "bottomRight") place({ x, y, w: w + dx, h: h + dy });
      else place({ x: x + dx, y: y + dy, w: w - dx, h: h - dy });
    };
    const onUp = () => {
      if (!drag.current) return;
      justDragged.current = drag.current.moved;
      drag.current = null;
      document.body.classList.remove("lensdrag");
    };
    const onResize = () => (isMobile() ? closeLens() : place(rect.current));
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", onResize);
      document.body.classList.remove("lensdrag");
    };
  }, [place, closeLens]);

  // The copy is for looking and clicking; keyboard users already have the real page.
  useEffect(() => {
    pageRef.current
      ?.querySelectorAll<HTMLElement>("a, button, input, textarea")
      .forEach((el) => (el.tabIndex = -1));
  });

  const startDrag = (event: PointerEvent, handle: Handle) => {
    if (event.button) return;
    justDragged.current = false;
    drag.current = {
      handle,
      x: event.clientX,
      y: event.clientY,
      from: { ...rect.current },
      moved: false,
    };
  };

  /** Finishing a drag isn't a click, and typing belongs in the real form. */
  const onClickCapture = (event: MouseEvent) => {
    if (justDragged.current) {
      justDragged.current = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const field = event.target;
    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
      event.stopPropagation();
      closeLens();
      document.querySelector<HTMLElement>(`main [name="${field.name}"]`)?.focus();
    }
  };

  return (
    <>
      <div className="lens open" aria-hidden="true">
        <div
          ref={pageRef}
          className={`lens-pg dk${personaTick === openedAtTick ? " noanim" : ""}`}
          onPointerDown={(event) => startDrag(event, "move")}
          onDragStart={(event) => event.preventDefault()}
          onClickCapture={onClickCapture}
        >
          <MirrorContext value={true}>{children}</MirrorContext>
        </div>
      </div>
      <div ref={frameRef} className="lens-frame open">
        <span className="hdl tl" onPointerDown={(event) => startDrag(event, "topLeft")} />
        <span className="hdl br" onPointerDown={(event) => startDrag(event, "bottomRight")} />
        <div className="lens-bar">
          <span
            className="mv"
            title="Drag to move"
            onPointerDown={(event) => startDrag(event, "move")}
          >
            ✥ <span ref={sizeRef} />
          </span>
          <button
            type="button"
            title="Switch the whole site to dark"
            aria-label="Switch the whole site to dark"
            onClick={goFullDark}
          >
            ⤢
          </button>
          <button type="button" title="Close lens" aria-label="Close lens" onClick={closeLens}>
            ✕
          </button>
        </div>
      </div>
    </>
  );
}
