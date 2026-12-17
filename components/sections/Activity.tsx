import { memo, useMemo, useSyncExternalStore } from "react";
import { contact, github, leetcode, sampleNotes } from "@/lib/content";
import { Panel } from "../Panel";
import { SiteLink } from "../SiteLink";
import { useSite } from "../site-context";

const LEGEND = ["#eceae5", "#e5d5ff", "#c9a8ff", "#a46bff", "#7c2cf0"];
const DAY_MS = 86_400_000;

/** SAMPLE: 53 weeks of made-up daily counts, the same on every visit. */
const dailyCounts = (() => {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 53 * 7 }, () => {
    const r = random();
    if (r < 0.33) return 0;
    if (r < 0.6) return 1 + (Math.floor(r * 10) % 3);
    if (r < 0.8) return 3 + (Math.floor(r * 20) % 4);
    if (r < 0.94) return 7 + (Math.floor(r * 30) % 5);
    return 12 + (Math.floor(r * 40) % 9);
  });
})();

const levelClass = (count: number) => {
  if (count === 0) return undefined;
  if (count < 3) return "l1";
  if (count < 7) return "l2";
  return count < 12 ? "l3" : "l4";
};

/** Today as a day number. Null in the prerendered HTML, where "today" isn't known. */
const noSubscription = () => () => {};
const useToday = () =>
  useSyncExternalStore(
    noSubscription,
    () => Math.floor(Date.now() / DAY_MS),
    () => null,
  );

const HeatCells = memo(function HeatCells({
  start,
  onHover,
}: {
  start: Date | null;
  onHover: (tip: string | null) => void;
}) {
  const format = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });
  return (
    <div className="heat" onMouseLeave={() => onHover(null)}>
      {dailyCounts.map((count, i) => (
        <i
          key={i}
          className={levelClass(count)}
          onMouseEnter={() => {
            if (!start) return;
            const day = format.format(new Date(start.getTime() + i * DAY_MS));
            onHover(`${count} contribution${count === 1 ? "" : "s"} on ${day}`);
          }}
        />
      ))}
    </div>
  );
});

function Months({ start }: { start: Date | null }) {
  return (
    <div className="months">
      {Array.from({ length: 13 }, (_, i) => (
        <span key={i}>
          {start
            ? new Date(start.getFullYear(), start.getMonth() + i, 1).toLocaleString("en", {
                month: "short",
              })
            : " "}
        </span>
      ))}
    </div>
  );
}

function Stats({ items }: { items: { value: string; label: string }[] }) {
  return (
    <div className="stats">
      {items.map(({ value, label }) => (
        <div key={label} className="stat">
          <b>{value}</b>
          <small>{label}</small>
        </div>
      ))}
    </div>
  );
}

export function Activity() {
  const { dayTip, setDayTip } = useSite();
  const today = useToday();
  const start = useMemo(
    () => (today === null ? null : new Date((today - (dailyCounts.length - 1)) * DAY_MS)),
    [today],
  );

  return (
    <Panel id="activity">
      <div className="wrap">
        <h2 className="rv">
          Coding <em>activity</em>
        </h2>
        <span className="sub rv d1">What I ship on GitHub, and how I practise on LeetCode.</span>
        <div className="act rv d2">
          <div>
            <div className="ah lab">
              <div>
                <span>01</span>GitHub
              </div>
              <SiteLink href={contact.github.url}>{contact.github.handle} ↗</SiteLink>
            </div>
            <div className="box">
              <div>
                <b>{github.contributions}</b> contributions in the last year
              </div>
              <Months start={start} />
              <HeatCells start={start} onHover={setDayTip} />
              <div className="hfoot">
                <span>{dayTip ?? "Hover a day for details"}</span>
                <span className="leg">
                  Less{" "}
                  {LEGEND.map((color) => (
                    <i key={color} style={{ background: color }} />
                  ))}{" "}
                  More
                </span>
              </div>
            </div>
            <Stats items={github.stats} />
          </div>
          <div>
            <div className="ah lab">
              <div>
                <span>02</span>LeetCode
              </div>
              <SiteLink href={contact.leetcode.url}>{contact.leetcode.handle} ↗</SiteLink>
            </div>
            <div className="box">
              <span className="big">{leetcode.solved}</span>{" "}
              <b style={{ fontFamily: "var(--hd)" }}>problems solved</b>
              {leetcode.levels.map(({ name, solved, total, percent, color }) => (
                <div key={name} className="lvl">
                  <div>
                    {name}
                    <small>
                      <b>{solved}</b> / {total}
                    </small>
                  </div>
                  <div className="trk">
                    <i style={{ width: `${percent}%`, background: color }} />
                  </div>
                </div>
              ))}
              <div className="langs">
                {leetcode.languages.map((language) => (
                  <span key={language} className="chip">
                    {language}
                  </span>
                ))}
              </div>
            </div>
            <Stats items={leetcode.stats} />
          </div>
        </div>
        {sampleNotes.activity && <div className="note">{sampleNotes.activity}</div>}
      </div>
    </Panel>
  );
}
