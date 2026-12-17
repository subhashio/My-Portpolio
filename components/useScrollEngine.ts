import { useEffect, type RefObject } from "react";
import { isMobile, useSite } from "./site-context";

const EASE_PER_FRAME = 0.085;
const FRAME_MS = 16.7;

/**
 * Turns vertical page scroll into eased sideways travel of the panel track, and
 * keeps everything tied to scroll position in step: the progress bar, the About
 * text, the header colour over Contact, and the copy inside the dark lens.
 * Writes to the DOM directly because it runs every frame.
 */
export function useScrollEngine(
  stageRef: RefObject<HTMLDivElement | null>,
  trackRef: RefObject<HTMLDivElement | null>,
  barRef: RefObject<HTMLDivElement | null>,
) {
  const { markSeen } = useSite();

  useEffect(() => {
    const stage = stageRef.current;
    const track = trackRef.current;
    const bar = barRef.current;
    if (!stage || !track || !bar) return;

    const about = track.querySelector<HTMLElement>(".about")!;
    const contact = track.querySelector<HTMLElement>(".contact")!;
    const words = [...track.querySelectorAll(".about .w")];
    const rows = [...track.querySelectorAll<HTMLElement>("[data-row]")].map((r) => r.dataset.row!);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let current = window.scrollY;
    let last = performance.now();
    let litWords = -1;
    let lensTrack: HTMLElement | null = null;
    let lensWords: Element[] = [];
    let raf = 0;

    const frame = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - last));
      last = now;
      const target = window.scrollY;
      current += (target - current) * (1 - Math.pow(1 - EASE_PER_FRAME, dt / FRAME_MS));
      if (reducedMotion.matches || Math.abs(target - current) < 0.05) current = target;

      const pageMax = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${pageMax > 0 ? current / pageMax : 0})`;

      const mobile = isMobile();
      const x = mobile ? 0 : Math.min(current, track.scrollWidth - window.innerWidth);
      const transform = `translate3d(${-x}px,0,0)`;
      track.style.transform = transform;

      // The lens mounts and unmounts, so look it up again each frame.
      const mirror = document.querySelector<HTMLElement>(".lens-pg .track");
      const mirrorChanged = mirror !== lensTrack;
      if (mirrorChanged) {
        lensTrack = mirror;
        lensWords = mirror ? [...mirror.querySelectorAll(".about .w")] : [];
      }
      if (lensTrack) {
        lensTrack.style.transform = transform;
        for (const id of rows) {
          const from = document.getElementById(`row-${id}`);
          const to = lensTrack.querySelector(`[data-row="${id}"]`);
          if (from && to) to.scrollLeft = from.scrollLeft;
        }
      }

      const aboutStart = mobile ? about.getBoundingClientRect().top : about.offsetLeft - x;
      const revealSpan = (mobile ? window.innerHeight : window.innerWidth) * 0.75;
      const progress = Math.min(1, Math.max(0, (revealSpan - aboutStart) / revealSpan));
      const lit = Math.round(progress * words.length);
      if (lit !== litWords || mirrorChanged) {
        litWords = lit;
        words.forEach((word, i) => word.classList.toggle("on", i < lit));
        lensWords.forEach((word, i) => word.classList.toggle("on", i < lit));
      }

      const box = contact.getBoundingClientRect();
      document.body.classList.toggle(
        "dark-zone",
        box.left < 120 && box.right > 120 && box.top < 60 && box.bottom > 60,
      );

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && markSeen(e.target.id)),
      { threshold: 0, rootMargin: "0px -15% -15% 0px" },
    );
    const panels = [...track.querySelectorAll<HTMLElement>(".panel")];
    panels.forEach((panel) => observer.observe(panel));

    // Tabbing into an off-screen panel: travel to it, and undo the browser's own
    // attempt to scroll the clipped stage, which would knock the track out of line.
    let tabbing = false;
    const onKeyDown = (event: KeyboardEvent) => {
      tabbing = event.key === "Tab";
    };
    const onPointerDown = () => {
      tabbing = false;
    };
    const onFocusIn = (event: FocusEvent) => {
      if (!tabbing || isMobile()) return;
      const panel = panels.find((p) => p.contains(event.target as Node));
      if (panel) window.scrollTo({ top: panel.offsetLeft, behavior: "instant" });
    };
    const onStageScroll = () => {
      stage.scrollLeft = 0;
      stage.scrollTop = 0;
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("focusin", onFocusIn);
    stage.addEventListener("scroll", onStageScroll);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.body.classList.remove("dark-zone");
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      track.removeEventListener("focusin", onFocusIn);
      stage.removeEventListener("scroll", onStageScroll);
    };
  }, [stageRef, trackRef, barRef, markSeen]);
}
