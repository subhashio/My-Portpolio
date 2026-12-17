import type { ComponentProps } from "react";

/** External link or file. A "#" href means "no destination yet": it renders but goes nowhere. */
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
  // Other sites and PDFs open in a new tab so the portfolio stays open.
  const newTab =
    href.startsWith("http") || href.endsWith(".pdf") ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return <a href={href} onClick={onClick} {...newTab} {...rest} />;
}
