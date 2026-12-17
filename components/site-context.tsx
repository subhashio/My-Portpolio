"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { focusAreas, personas, type PanelId } from "@/lib/content";
import { useAmbientSound } from "./useAmbientSound";

export const MOBILE_QUERY = "(max-width: 820px)";
export const isMobile = () => window.matchMedia(MOBILE_QUERY).matches;

/** Which scroll arrows are disabled for a card row. */
export type RowEdges = { atStart: boolean; atEnd: boolean };

function useSiteState() {
  const [introDone, setIntroDone] = useState(false);
  const [dark, setDark] = useState(false);
  const [lensOpen, setLensOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [socialOpen, setSocialOpen] = useState(false);
  const [category, setCategory] = useState("All");
  const [dayTip, setDayTip] = useState<string | null>(null);
  const [seen, setSeen] = useState<ReadonlySet<string>>(() => new Set(["hero"]));
  const [edges, setEdges] = useState<Record<string, RowEdges>>({});
  const sound = useAmbientSound();

  const finishIntro = useCallback(() => setIntroDone(true), []);
  const closeLens = useCallback(() => setLensOpen(false), []);

  const markSeen = useCallback((id: string) => {
    setSeen((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  }, []);

  const updateEdges = useCallback((rowId: string, next: RowEdges) => {
    setEdges((prev) => {
      const old = prev[rowId];
      if (old && old.atStart === next.atStart && old.atEnd === next.atEnd) return prev;
      return { ...prev, [rowId]: next };
    });
  }, []);

  const goTo = useCallback((id: PanelId) => {
    setMenuOpen(false);
    const panel = document.getElementById(id);
    if (!panel) return;
    // The scroll engine eases towards this on desktop, so the jump itself is instant.
    window.scrollTo({ top: isMobile() ? panel.offsetTop : panel.offsetLeft, behavior: "instant" });
  }, []);

  /** Desktop: open the lens first. Phones, or when already dark: switch the whole site. */
  const toggleTheme = useCallback(() => {
    if (dark) setDark(false);
    else if (isMobile()) setDark(true);
    else setLensOpen((open) => !open);
  }, [dark]);

  const goFullDark = useCallback(() => {
    setLensOpen(false);
    setDark(true);
  }, []);

  useEffect(() => {
    if (!dark) return;
    document.documentElement.dataset.theme = "dark";
    document.body.classList.add("dk");
    return () => {
      delete document.documentElement.dataset.theme;
      document.body.classList.remove("dk");
    };
  }, [dark]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      setSocialOpen(false);
    };
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("[data-social]")) return;
      setSocialOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return useMemo(
    () => ({
      introDone,
      finishIntro,
      dark,
      lensOpen,
      closeLens,
      toggleTheme,
      goFullDark,
      menuOpen,
      setMenuOpen,
      socialOpen,
      setSocialOpen,
      category,
      setCategory,
      dayTip,
      setDayTip,
      seen,
      markSeen,
      edges,
      updateEdges,
      goTo,
      sound,
    }),
    [
      introDone,
      finishIntro,
      dark,
      lensOpen,
      closeLens,
      toggleTheme,
      goFullDark,
      menuOpen,
      socialOpen,
      category,
      dayTip,
      seen,
      markSeen,
      edges,
      updateEdges,
      goTo,
      sound,
    ],
  );
}

const SiteContext = createContext<ReturnType<typeof useSiteState> | null>(null);

/** Separate from SiteContext so the hero's timers don't re-render the other sections. */
const HeroContext = createContext({ personaTick: 0, focusIndex: 0 });

/** True inside the dark lens, which shows a second, synced copy of the site. */
export const MirrorContext = createContext(false);

export function useSite() {
  const value = useContext(SiteContext);
  if (!value) throw new Error("useSite must be used inside SiteProvider");
  return value;
}

export function useHero() {
  const { personaTick, focusIndex } = useContext(HeroContext);
  return { personaTick, persona: personas[personaTick % personas.length], focusIndex };
}

export const useIsMirror = () => useContext(MirrorContext);

function HeroProvider({ children }: { children: ReactNode }) {
  const [personaTick, setPersonaTick] = useState(0);
  const [focusIndex, setFocusIndex] = useState(0);

  useEffect(() => {
    const persona = setInterval(() => setPersonaTick((tick) => tick + 1), 3600);
    const focus = setInterval(() => setFocusIndex((i) => (i + 1) % focusAreas.length), 2200);
    return () => {
      clearInterval(persona);
      clearInterval(focus);
    };
  }, []);

  const value = useMemo(() => ({ personaTick, focusIndex }), [personaTick, focusIndex]);
  return <HeroContext value={value}>{children}</HeroContext>;
}

export function SiteProvider({ children }: { children: ReactNode }) {
  return (
    <SiteContext value={useSiteState()}>
      <HeroProvider>{children}</HeroProvider>
    </SiteContext>
  );
}
