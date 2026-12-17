"use client";

import { useRef, type CSSProperties, type RefObject } from "react";
import { panels } from "@/lib/content";
import { Header } from "./Header";
import { Lens } from "./Lens";
import { Loader } from "./Loader";
import { Menu } from "./Menu";
import { SocialPopover } from "./SocialPopover";
import { SiteProvider, useSite } from "./site-context";
import { useScrollEngine } from "./useScrollEngine";
import { About } from "./sections/About";
// Coding activity is hidden for now; see the matching line in lib/content.ts.
// import { Activity } from "./sections/Activity";
import { Contact } from "./sections/Contact";
import { Hero } from "./sections/Hero";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";
// Credentials (Awards) is hidden for now; see the matching line in lib/content.ts.
import { /* Awards, */ Education, Work } from "./sections/Timelines";

function Stage({
  stageRef,
  trackRef,
}: {
  stageRef?: RefObject<HTMLDivElement | null>;
  trackRef?: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="stage" ref={stageRef}>
      <div className="track" ref={trackRef}>
        <Hero />
        <About />
        <Projects />
        <Skills />
        {/* <Activity /> */}
        <Work />
        <Education />
        {/* <Awards /> */}
        <Contact />
      </div>
    </div>
  );
}

function Site() {
  const { introDone, lensOpen } = useSite();
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  useScrollEngine(stageRef, trackRef, barRef);

  return (
    <div className={introDone ? undefined : "intro"}>
      <Loader />
      <div className="bar" ref={barRef} />
      <Header />
      <SocialPopover />
      <Menu />
      <main className="pin" style={{ "--panels": panels.length } as CSSProperties}>
        <Stage stageRef={stageRef} trackRef={trackRef} />
      </main>
      {lensOpen && (
        <Lens>
          <Stage />
          <Menu />
          <SocialPopover />
          <Header />
        </Lens>
      )}
    </div>
  );
}

export function Portfolio() {
  return (
    <SiteProvider>
      <Site />
    </SiteProvider>
  );
}
