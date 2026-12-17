import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

// The whole site is one page. Add new pages here when there are more.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url, changeFrequency: "monthly", priority: 1 }];
}
