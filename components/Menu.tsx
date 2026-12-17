import { panels } from "@/lib/content";
import { Icon } from "./Icon";
import { useSite } from "./site-context";

export function Menu() {
  const { menuOpen, goTo } = useSite();
  return (
    <nav className={`menu${menuOpen ? " open" : ""}`} aria-label="Sections">
      <ol>
        {panels.map(({ id, name }, i) => (
          <li key={id} style={{ transitionDelay: `${120 + i * 45}ms` }}>
            <a
              href={`#${id}`}
              onClick={(event) => {
                event.preventDefault();
                goTo(id);
              }}
            >
              <span>0{i + 1}</span>
              <strong>{name}</strong>
              <Icon name="arrow" />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
