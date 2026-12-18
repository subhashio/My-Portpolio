import Link from "next/link";
import { contact, site } from "@/lib/content";

// Shared frame for /blog and every post: a simple top bar and footer, scrolling normally.
export default function BlogLayout({ children }: LayoutProps<"/blog">) {
  return (
    <div className="blog">
      <header className="blog-top">
        <Link className="logo" href="/" aria-label={`${site.name}, home`}>
          <span>S</span>
          <span className="r">UBHASH</span>
          <span className="sp" />
          <span>A</span>
          <span className="r">DHIKARI</span>
          <i>.</i>
        </Link>
        <nav className="lab" aria-label="Blog">
          <Link href="/blog">Blog</Link>
          <Link href="/">Portfolio</Link>
          <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer">
            Resume
          </a>
        </nav>
      </header>
      {children}
      <footer className="blog-foot">
        <p>
          Written by <Link href="/">{site.name}</Link>, a backend-focused full stack engineer in Nepal.
        </p>
        <p className="lab">
          <a href={contact.github.url} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={contact.linkedin.url} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={`mailto:${contact.email}`}>Email</a>
        </p>
      </footer>
    </div>
  );
}
