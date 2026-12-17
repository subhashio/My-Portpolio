import { projects, sampleNotes, type Project } from "@/lib/content";
import { CardRow, Chips, RowArrows } from "../CardRow";
import { Icon } from "../Icon";
import { Panel } from "../Panel";
import { SiteLink } from "../SiteLink";
import { useSite } from "../site-context";

const categories = ["All", ...new Set(projects.map((project) => project.category))];

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article className="card" style={{ animationDelay: `${index * 70}ms` }}>
      <div className="top">
        <span>{project.date ?? project.category}</span>
        <span className="kick">{project.label}</span>
      </div>
      <h3>
        {project.title}
        {project.status && <span className="status">{project.status}</span>}
      </h3>
      <p>{project.summary}</p>
      <Chips items={project.stack} />
      {(project.demoUrl || project.repos) && (
        <div className="links">
          {project.demoUrl && <SiteLink href={project.demoUrl}>↗ Live demo</SiteLink>}
          {project.repos?.map(({ label, url, stars }) => (
            <SiteLink
              key={url}
              href={url}
              aria-label={`${project.title} ${label} code on GitHub${stars ? `, ${stars} stars` : ""}`}
            >
              <Icon name="github" size={12} /> {label}
              {stars && <span className="kick">★ {stars}</span>}
            </SiteLink>
          ))}
        </div>
      )}
    </article>
  );
}

export function Projects() {
  const { category, setCategory } = useSite();
  const shown = projects.filter((p) => category === "All" || p.category === category);

  return (
    <Panel id="projects">
      <div className="wrap">
        <div className="head rv">
          <div>
            <h2>
              Featured <em>projects</em>
            </h2>
            <span className="sub">
              A collection of projects that turn ideas into real, usable experiences.
            </span>
          </div>
          <div className="ctl">
            <RowArrows rowId="projects" />
            <div className="pills">
              {categories.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={`pill${name === category ? " on" : ""}`}
                  aria-pressed={name === category}
                  onClick={() => setCategory(name)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
        {/* Keyed so a new filter starts from the first card and replays the entrance. */}
        <CardRow key={category} id="projects">
          {shown.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}
        </CardRow>
        {sampleNotes.projects && <div className="note rv d2">{sampleNotes.projects}</div>}
      </div>
    </Panel>
  );
}
