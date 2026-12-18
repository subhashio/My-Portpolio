import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Marked, type Tokens } from "marked";
import { highlight } from "sugar-high";

/*
 * Blog posts are Markdown files in content/blog. The file name is the address:
 * content/blog/my-post.md becomes /blog/my-post.
 *
 * Each file starts with a header between --- lines:
 *   title: shown on the page and in Google (aim for under 60 characters)
 *   description: shown under the title in Google (under 160 characters)
 *   date: 2026-12-18
 *   updated: optional, the date of the last real change
 *   tags: NestJS, PostgreSQL
 *   draft: true hides the post until it is ready
 *
 * Files are read synchronously so the pages are built once, at build time.
 */

const DIR = join(process.cwd(), "content/blog");

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  tags: string[];
  readingMinutes: number;
};

export type Heading = { id: string; text: string };

export type Post = PostMeta & { html: string; headings: Heading[] };

function parseFile(slug: string) {
  const raw = readFileSync(join(DIR, `${slug}.md`), "utf8");
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(raw);
  if (!match) throw new Error(`content/blog/${slug}.md needs a --- header.`);
  const fields: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const at = line.indexOf(":");
    if (at > 0) fields[line.slice(0, at).trim()] = line.slice(at + 1).trim().replace(/^"(.*)"$/, "$1");
  }
  for (const key of ["title", "description", "date"]) {
    if (!fields[key]) throw new Error(`content/blog/${slug}.md is missing "${key}".`);
  }
  const body = match[2];
  const meta: PostMeta = {
    slug,
    title: fields.title,
    description: fields.description,
    date: fields.date,
    updated: fields.updated || undefined,
    tags: fields.tags ? fields.tags.split(",").map((tag) => tag.trim()) : [],
    // About 220 words a minute; code reads slower, which roughly evens out.
    readingMinutes: Math.max(1, Math.round(body.split(/\s+/).length / 220)),
  };
  return { meta, body, draft: fields.draft === "true" };
}

/** Published posts, newest first. */
export function getPosts(): PostMeta[] {
  return readdirSync(DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => parseFile(file.replace(/\.md$/, "")))
    .filter((post) => !post.draft)
    .map((post) => post.meta)
    .sort((a, b) => b.date.localeCompare(a.date));
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Markdown output escapes quotes and ampersands; plain-text uses (the contents list) need them back.
const decodeEntities = (text: string) =>
  text
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function getPost(slug: string): Post | null {
  if (!getPosts().some((post) => post.slug === slug)) return null;
  const { meta, body } = parseFile(slug);
  const headings: Heading[] = [];

  const marked = new Marked({
    renderer: {
      // Second-level headings get an id so the contents list and shared links can jump to them.
      heading({ tokens, depth }: Tokens.Heading) {
        const html = this.parser.parseInline(tokens);
        const id = slugify(html);
        if (depth === 2) headings.push({ id, text: decodeEntities(html.replace(/<[^>]+>/g, "")) });
        return `<h${depth} id="${id}"><a href="#${id}">${html}</a></h${depth}>\n`;
      },
      code({ text, lang }: Tokens.Code) {
        const label = lang ? `<span class="lang">${escapeHtml(lang)}</span>` : "";
        return `<figure class="code">${label}<pre><code>${highlight(text)}</code></pre></figure>\n`;
      },
      link({ href, title, tokens }: Tokens.Link) {
        const text = this.parser.parseInline(tokens);
        const external = /^https?:\/\//.test(href) && !href.includes("subhashadhikari.dev");
        const extra = external ? ' target="_blank" rel="noopener noreferrer"' : "";
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
        return `<a href="${escapeHtml(href)}"${titleAttr}${extra}>${text}</a>`;
      },
    },
  });

  const html = marked.parse(body, { async: false });
  return { ...meta, html, headings };
}

export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
