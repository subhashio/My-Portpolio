import { useSyncExternalStore, type ReactNode } from "react";
import { awards, education, work, type PanelId, type TimelineEntry } from "@/lib/content";
import { CardRow, Chips, RowArrows } from "../CardRow";
import { Panel } from "../Panel";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Nov 2026 – Present" → months since Jan of year 0, or null if it doesn't parse. */
function startMonth(period: string) {
  const match = period.match(/^(\w{3}) (\d{4})/);
  const month = match ? MONTHS.indexOf(match[1]) : -1;
  return match && month >= 0 ? Number(match[2]) * 12 + month : null;
}

/** Counted like LinkedIn: both the first and current month count. */
function formatMonths(total: number) {
  const years = Math.floor(total / 12);
  const months = total % 12;
  const parts = [
    years && `${years} yr${years > 1 ? "s" : ""}`,
    months && `${months} mo${months > 1 ? "s" : ""}`,
  ];
  return parts.filter(Boolean).join(" ");
}

/** This month, read in the browser only: the page is prerendered, so "now" isn't known then. */
const noSubscription = () => () => {};
const useThisMonth = () =>
  useSyncExternalStore(
    noSubscription,
    () => {
      const now = new Date();
      return now.getFullYear() * 12 + now.getMonth();
    },
    () => null,
  );

/** For an ongoing role: a duration that keeps itself up to date. */
function OngoingDuration({ period }: { period: string }) {
  const now = useThisMonth();
  const start = startMonth(period);
  const value = now !== null && start !== null ? `${formatMonths(now - start + 1)} · Ongoing` : "\u00a0";
  return (
    <div className="foot">
      Duration <b>{value}</b>
    </div>
  );
}

function Timeline({
  id,
  title,
  subtitle,
  entries,
}: {
  id: PanelId;
  title: ReactNode;
  subtitle: string;
  entries: TimelineEntry[];
}) {
  return (
    <Panel id={id}>
      <div className="wrap">
        <div className="head rv">
          <div>
            <h2>{title}</h2>
            <span className="sub">{subtitle}</span>
          </div>
          <RowArrows rowId={id} />
        </div>
        <CardRow id={id}>
          {entries.map((entry, i) => (
            <div key={`${entry.org} ${entry.title} ${entry.period ?? ""}`} className="tcol">
              <div className="when">
                <span>0{i + 1}</span>
                {entry.period}
              </div>
              <article className="tcard">
                <span className="kick">{entry.kind}</span>
                <h3>{entry.title}</h3>
                <div className="org">{entry.org}</div>
                <p>{entry.summary}</p>
                {entry.tags.length > 0 && <Chips items={entry.tags} />}
                {entry.footer ? (
                  <div className="foot">
                    {entry.footer.label} <b>{entry.footer.value}</b>
                  </div>
                ) : (
                  entry.period?.endsWith("Present") && <OngoingDuration period={entry.period} />
                )}
              </article>
            </div>
          ))}
        </CardRow>
      </div>
    </Panel>
  );
}

export const Work = () => (
  <Timeline
    id="work"
    title={
      <>
        Work <em>experience</em>
      </>
    }
    subtitle="Roles I've held, and the problems each one put in front of me."
    entries={work}
  />
);

export const Education = () => (
  <Timeline
    id="edu"
    title={
      <>
        Academic <em>journey</em>
      </>
    }
    subtitle="Degrees, institutes, and academic milestones."
    entries={education}
  />
);

export const Awards = () => (
  <Timeline
    id="awards"
    title={
      <>
        Credentials &amp; <em>achievements</em>
      </>
    }
    subtitle="Certifications, honours, and recognitions collected along the way."
    entries={awards}
  />
);
