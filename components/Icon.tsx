import type { ReactNode } from "react";
import { iconPaths, type BrandIcon } from "@/lib/icon-paths";

/** Outline icons drawn for this site, for things without a brand mark. */
const outlines = {
  zustand: (
    <>
      <circle cx="6" cy="6" r="3" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="12" cy="13" r="8" />
      <circle cx="9" cy="12" r="1" fill="currentColor" />
      <circle cx="15" cy="12" r="1" fill="currentColor" />
      <ellipse cx="12" cy="16" rx="2.4" ry="1.6" />
    </>
  ),
  rest: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="3" />
      <circle cx="8" cy="12" r="1.2" fill="currentColor" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
      <circle cx="16" cy="12" r="1.2" fill="currentColor" />
    </>
  ),
  ocr: (
    <>
      <path d="M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4" />
      <text
        x="12"
        y="14.5"
        textAnchor="middle"
        fontSize="6.5"
        fontWeight="700"
        fontFamily="Arial,sans-serif"
        fill="currentColor"
        stroke="none"
      >
        OCR
      </text>
    </>
  ),
  groq: (
    <>
      <circle cx="12" cy="12" r="8.5" strokeWidth="2.6" />
      <circle cx="12" cy="12" r="3.2" strokeWidth="2.6" />
    </>
  ),
  bcrypt: (
    <>
      <path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6z" />
      <circle cx="12" cy="10.5" r="1.8" />
      <path d="M12 12.3v3.4" />
    </>
  ),
  antigravity: (
    <path d="M3 20c2.5-.5 4-3 5.2-6.5L12 3l3.8 10.5C17 17 18.5 19.5 21 20" strokeWidth="2.2" />
  ),
  leetcode: (
    <path
      d="M14 3 6 11a3 3 0 0 0 0 4.2l3 3a3 3 0 0 0 4.2 0L15 16.4M8.5 9.5 12 6M11 13h9"
      strokeWidth="2.4"
    />
  ),
  discord: <path d="M4 5h16v11H9l-5 4z" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" strokeWidth="2" />,
  chevronLeft: <path d="m15 6-6 6 6 6" strokeWidth="2.4" />,
  chevronRight: <path d="m9 6 6 6-6 6" strokeWidth="2.4" />,
} satisfies Record<string, ReactNode>;

export type IconName = BrandIcon | keyof typeof outlines;

const isOutline = (name: IconName): name is keyof typeof outlines => name in outlines;

export function Icon({ name, size }: { name: IconName; size?: number }) {
  if (isOutline(name)) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {outlines[name]}
      </svg>
    );
  }
  const { size: box, paths } = iconPaths[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${box} ${box}`}
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden="true"
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
