import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";
import { useIsMirror, useSite } from "./site-context";

/** Sideways-scrolling row of cards. Pair with <RowArrows> using the same id. */
export function CardRow({ id, children }: { id: string; children: ReactNode }) {
  const { updateEdges } = useSite();
  const mirror = useIsMirror();
  const ref = useRef<HTMLDivElement>(null);

  const measure = useCallback(() => {
    const row = ref.current;
    if (!row || mirror) return;
    updateEdges(id, {
      atStart: row.scrollLeft < 4,
      atEnd: row.scrollLeft + row.clientWidth >= row.scrollWidth - 4,
    });
  }, [id, mirror, updateEdges]);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [measure]);

  return (
    <div
      ref={ref}
      id={mirror ? undefined : `row-${id}`}
      data-row={id}
      className="hs rv d1"
      onScroll={measure}
    >
      {children}
    </div>
  );
}

export function RowArrows({ rowId }: { rowId: string }) {
  const { edges } = useSite();
  const { atStart, atEnd } = edges[rowId] ?? { atStart: true, atEnd: false };

  const step = (direction: 1 | -1) => {
    const row = document.getElementById(`row-${rowId}`);
    const card = row?.firstElementChild;
    if (card instanceof HTMLElement) row?.scrollBy({ left: direction * (card.offsetWidth + 22) });
  };

  return (
    <div className="arws">
      <button
        type="button"
        className="arw"
        aria-label="Scroll left"
        disabled={atStart}
        onClick={() => step(-1)}
      >
        <Icon name="chevronLeft" size={16} />
      </button>
      <button
        type="button"
        className="arw"
        aria-label="Scroll right"
        disabled={atEnd}
        onClick={() => step(1)}
      >
        <Icon name="chevronRight" size={16} />
      </button>
    </div>
  );
}

export function Chips({ items }: { items: string[] }) {
  return (
    <div className="chips">
      {items.map((item) => (
        <span key={item} className="chip">
          {item}
        </span>
      ))}
    </div>
  );
}
