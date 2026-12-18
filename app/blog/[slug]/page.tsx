import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { formatDate, getPost, getPosts } from "@/lib/blog";
import { contact, seo, site } from "@/lib/content";

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  // Checked here too: metadata runs before the page streams, so an unknown post gets a real 404 status.
  if (!post) notFound();
  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    authors: [{ name: site.name, url: site.url }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [site.url],
      tags: post.tags,
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description },
  };
}

export default function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  // Reading the address inside Suspense keeps navigation instant. Every post is still prebuilt as full HTML.
  return (
    <Suspense fallback={<main className="blog-main" aria-busy="true" />}>
      <BlogPost params={params} />
    </Suspense>
  );
}

async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const url = `${site.url}/blog/${post.slug}`;
  // Tells Google this is an article by you, for richer search results.
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.updated ?? post.date,
      url,
      mainEntityOfPage: url,
      image: `${url}/opengraph-image`,
      keywords: post.tags.join(", "),
      author: {
        "@type": "Person",
        name: site.name,
        url: site.url,
        jobTitle: seo.jobTitle,
        sameAs: [contact.github.url, contact.linkedin.url],
      },
      publisher: { "@type": "Person", name: site.name, url: site.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: site.url },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${site.url}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];

  return (
    <main className="blog-main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <article>
        <nav className="lab crumbs" aria-label="Breadcrumb">
          <Link href="/blog">← All posts</Link>
        </nav>
        <h1>{post.title}</h1>
        <p className="lab meta">
          By <Link href="/">{site.name}</Link> · <time dateTime={post.date}>{formatDate(post.date)}</time> ·{" "}
          {post.readingMinutes} min read
          {post.updated && (
            <>
              {" "}
              · Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>
            </>
          )}
        </p>
        {post.headings.length > 2 && (
          <nav className="toc" aria-label="Contents">
            <p className="lab">Contents</p>
            <ol>
              {post.headings.map((heading) => (
                <li key={heading.id}>
                  <a href={`#${heading.id}`}>{heading.text}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
      <aside className="author">
        <p>
          <strong>{site.name}</strong> is a backend-focused full stack engineer who builds with NestJS, Spring Boot,
          PostgreSQL and Next.js. <Link href="/">See my projects</Link> or{" "}
          <a href={contact.github.url} target="_blank" rel="noopener noreferrer">
            follow me on GitHub
          </a>
          .
        </p>
      </aside>
      <nav className="lab crumbs" aria-label="More">
        <Link href="/blog">← All posts</Link>
      </nav>
    </main>
  );
}
