import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from "next/font/google";
import { contact, seo, site } from "@/lib/content";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  axes: ["opsz"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: "500",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: seo.title, template: `%s | ${site.name}` },
  description: seo.description,
  keywords: seo.keywords,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  category: "Portfolio",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  // The preview image comes from app/opengraph-image.tsx.
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: seo.title,
    description: seo.description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: seo.title, description: seo.description },
  verification: { google: seo.googleVerification },
};

/** Tells Google who the site is about, for richer search results. */
const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    alternateName: seo.alternateNames,
    jobTitle: seo.jobTitle,
    url: site.url,
    image: `${site.url}/opengraph-image`,
    email: `mailto:${contact.email}`,
    sameAs: [contact.github.url, contact.linkedin.url, contact.instagram.url],
    address: { "@type": "PostalAddress", addressCountry: "Nepal" },
    knowsAbout: seo.knowsAbout,
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    description: seo.description,
    inLanguage: "en-US",
  },
];
// Escapes "<" so text in the data can never close the script tag early.
const structuredDataJson = JSON.stringify(structuredData).replace(/</g, "\\u003c");

// Runs before first paint so returning visitors never see the loader flash.
const introCheck = `try{if(sessionStorage.getItem("introSeen")==="1")document.documentElement.dataset.introSeen=""}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${dmSans.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: introCheck }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataJson }} />
        {children}
      </body>
      <GoogleAnalytics gaId={seo.googleAnalyticsId} />
    </html>
  );
}
