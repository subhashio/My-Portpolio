import { Fragment, memo } from "react";
import { about } from "@/lib/content";
import { Panel } from "../Panel";

/** Wraps every word in a span; the scroll engine lights them up one by one. */
function Words({ text }: { text: string }) {
  return text.split(/(\s+)/).map((part, i) =>
    part.trim() ? (
      <span key={i} className="w">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

// Memoised because the engine owns the words' "on" class once they are rendered.
const AboutText = memo(function AboutText() {
  return (
    <div className="txt">
      {about.map((paragraph) => (
        <p key={paragraph}>
          {paragraph.split("**").map((chunk, i) => {
            const words = <Words text={chunk} />;
            return i % 2 ? <b key={i}>{words}</b> : <Fragment key={i}>{words}</Fragment>;
          })}
        </p>
      ))}
    </div>
  );
});

export function About() {
  return (
    <Panel id="about">
      <div className="wrap">
        <h2 className="rv">
          About <em>me</em>
        </h2>
        <span className="sub rv d1">I build software that works, scales, and lasts.</span>
        <AboutText />
      </div>
    </Panel>
  );
}
