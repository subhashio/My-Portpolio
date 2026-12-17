import Image from "next/image";
import { focusAreas, seo, site } from "@/lib/content";
import { Panel } from "../Panel";
import { SiteLink } from "../SiteLink";
import { useHero, useSite } from "../site-context";

export function Hero() {
  const { goTo } = useSite();
  const { personaTick, persona, focusIndex } = useHero();

  return (
    <Panel id="hero">
      {/* Keyed by tick so the letters animate in again on every change. */}
      <div className="ghost" key={`ghost-${personaTick}`} aria-hidden="true">
        {[...persona.ghost].map((letter, i) => (
          <span key={i} style={{ animationDelay: `${i * 45}ms` }}>
            {letter}
          </span>
        ))}
      </div>
      <div className="glow" />
      <div className="photo">
        <Image
          src="/portrait.webp"
          alt={`Portrait of ${site.name}, ${seo.jobTitle.toLowerCase()}`}
          width={1048}
          height={1100}
          sizes="(max-width: 820px) 82vw, 42vw"
          preload
        />
      </div>
      <div className="left">
        <h1 key={`title-${personaTick}`} onClick={() => goTo("work")}>
          {/* Read by Google and screen readers; the name is already shown in the logo. */}
          <span className="sr-only">{site.name}, </span>
          {persona.lines.map((line, i) => (
            <span key={line} style={{ animationDelay: `${i * 80}ms` }}>
              {line}{" "}
            </span>
          ))}
        </h1>
        <p>{site.tagline}</p>
        <a
          className="btn solid"
          href="#projects"
          onClick={(event) => {
            event.preventDefault();
            goTo("projects");
          }}
        >
          View my work <b>→</b>
        </a>{" "}
        <SiteLink className="btn" href={site.resumeUrl}>
          Resume <b>↗</b>
        </SiteLink>
      </div>
      <button type="button" className="scroll-hint lab" onClick={() => goTo("about")}>
        Scroll <i />›
      </button>
      <nav className="roles" aria-label="Focus areas">
        {focusAreas.map((area, i) => (
          <a
            key={area}
            href="#skills"
            className={i === focusIndex ? "on" : undefined}
            onClick={(event) => {
              event.preventDefault();
              goTo("skills");
            }}
          >
            {area}
          </a>
        ))}
      </nav>
    </Panel>
  );
}
