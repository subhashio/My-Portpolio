import type { CSSProperties } from "react";
import { skills } from "@/lib/content";
import { Icon } from "../Icon";
import { Panel } from "../Panel";

export function Skills() {
  return (
    <Panel id="skills">
      <div className="wrap">
        <h2 className="rv">
          Skills &amp; <em>technologies</em>
        </h2>
        <span className="sub rv d1">
          Technologies, frameworks, and engineering tools I use to build scalable systems.
        </span>
        <div className="skill-grid rv d2">
          {skills.map(({ group, items }, i) => (
            <div key={group} className="grp">
              <h3 className="lab">
                <span>0{i + 1}</span>
                {group}
              </h3>
              <div className="tiles">
                {items.map(({ name, icon, color }) => (
                  <div
                    key={name}
                    className="tile"
                    style={color ? ({ "--c": color } as CSSProperties) : undefined}
                  >
                    <Icon name={icon} />
                    <small className={name.length > 10 ? "long" : undefined}>{name}</small>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}
