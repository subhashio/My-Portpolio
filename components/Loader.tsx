"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/content";
import { useSite } from "./site-context";

const letters = [...site.name.toUpperCase()];

/** Types the name, selects it backwards like a text editor, then lifts. Once per session. */
export function Loader() {
  const { introDone, finishIntro } = useSite();
  const [typed, setTyped] = useState(0);
  const [selectedFrom, setSelectedFrom] = useState(letters.length);

  useEffect(() => {
    if (introDone) return;
    const skip =
      "introSeen" in document.documentElement.dataset ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const next = (): [delay: number, run: () => void] => {
      if (skip) return [0, finishIntro];
      if (typed < letters.length) {
        const delay = typed === 0 ? 350 : letters[typed - 1] === " " ? 60 : 95;
        return [delay, () => setTyped(typed + 1)];
      }
      if (selectedFrom > 0) {
        return [
          selectedFrom === letters.length ? 500 : 32,
          () => setSelectedFrom(selectedFrom - 1),
        ];
      }
      return [
        520,
        () => {
          try {
            sessionStorage.setItem("introSeen", "1");
          } catch {
            // Storage can be blocked; the intro just plays again next time.
          }
          finishIntro();
        },
      ];
    };
    const [delay, run] = next();
    const timer = setTimeout(run, delay);
    return () => clearTimeout(timer);
  }, [introDone, finishIntro, typed, selectedFrom]);

  const caretAt = selectedFrom < letters.length ? selectedFrom : typed;
  const cells = letters.map((letter, i) => {
    const state = [letter === " " && "sp", i < typed && "on", i >= selectedFrom && "sel"];
    return (
      <span key={i} className={state.filter(Boolean).join(" ")}>
        {letter === " " ? null : letter}
      </span>
    );
  });
  cells.splice(caretAt, 0, <i key="caret" />);

  return (
    <div className={`loader${introDone ? " done" : ""}`} role="status" aria-label="Loading">
      <p className="ltxt" aria-hidden="true">
        {cells}
      </p>
    </div>
  );
}
