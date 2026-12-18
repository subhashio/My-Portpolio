import type { Metadata } from "next";
import Link from "next/link";
import { formatDate, getPosts } from "@/lib/blog";
import { site } from "@/lib/content";

const description =
  "Notes from building backends: NestJS, Spring Boot, PostgreSQL, authentication and multi-tenant SaaS, by Subhash Adhikari.";

export const metadata: Metadata = {
  title: "Blog",
  description,
  alternates: { canonical: "/blog" },
  openGraph: { title: `Blog | ${site.name}`, description, url: "/blog", type: "website" },
};

export default function BlogIndex() {
  const posts = getPosts();

  return (
    <main className="blog-main wide">
      <p className="lab kicker">Writing</p>
      <h1>Blog</h1>
      <p className="intro">
        What I learn building backends: how I design APIs, model data, secure them and keep them maintainable.
      </p>
      {posts.length === 0 ? (
        <p className="empty">First post coming soon.</p>
      ) : (
        // Same card design as the portfolio's projects.
        <ol className="post-grid">
          {posts.map((post, index) => (
            <li key={post.slug}>
              <Link className="card" href={`/blog/${post.slug}`} style={{ animationDelay: `${index * 70}ms` }}>
                <div className="top">
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                  <span className="kick">{post.readingMinutes} min read</span>
                </div>
                <h2>{post.title}</h2>
                <p>{post.description}</p>
                <div className="chips">
                  {post.tags.map((tag) => (
                    <span key={tag} className="chip">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="links">
                  <span>Read post →</span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
