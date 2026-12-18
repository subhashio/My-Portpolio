import { ImageResponse } from "next/og";
import { getPost, getPosts } from "@/lib/blog";
import { site } from "@/lib/content";

// The card shown when a post is shared on LinkedIn, X, WhatsApp and so on.
export const alt = "Blog post by Subhash Adhikari";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  const title = post?.title ?? "Blog";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#f6f5f0",
          color: "#1f1f1e",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26, color: "#8d8c87" }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#ff4f0f" }} />
          subhashadhikari.dev/blog
        </div>
        <div style={{ fontSize: title.length > 60 ? 58 : 68, fontWeight: 800, lineHeight: 1.1, letterSpacing: -1.5 }}>
          {title}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28 }}>
          <span>{site.name}</span>
          <span style={{ color: "#ff4f0f" }}>{post?.tags.slice(0, 3).join(" · ")}</span>
        </div>
      </div>
    ),
    size,
  );
}
