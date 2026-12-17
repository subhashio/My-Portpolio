import type { ReactNode } from "react";
import type { PanelId } from "@/lib/content";
import { useIsMirror, useSite } from "./site-context";

/** One full-screen section. Its content animates in the first time it is seen. */
export function Panel({ id, children }: { id: PanelId; children: ReactNode }) {
  const { seen } = useSite();
  const mirror = useIsMirror();
  return (
    <section id={mirror ? undefined : id} className={`panel ${id}${seen.has(id) ? " in" : ""}`}>
      {children}
    </section>
  );
}
