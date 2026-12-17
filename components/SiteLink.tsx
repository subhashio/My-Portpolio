import type { ComponentProps } from "react";

/** External link. A "#" href means "no destination yet": it renders but goes nowhere. */
export function SiteLink({ href, onClick, ...rest }: ComponentProps<"a"> & { href: string }) {
  if (href === "#") {
    return (
      <a
        href="#"
        {...rest}
        onClick={(event) => {
          event.preventDefault();
          onClick?.(event);
        }}
      />
    );
  }
  const newTab = href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return <a href={href} onClick={onClick} {...newTab} {...rest} />;
}
