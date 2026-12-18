/*
 * From Uiverse.io by Praashoo7 - https://uiverse.io/Praashoo7/fat-horse-65
 * MIT License, Copyright (c) Praashoo7 (Prashant)
 *
 * Adapted for this site: classes prefixed with "nf-", recoloured to the site palette,
 * and the site's fonts instead of Montserrat. Styles live in app/styles/not-found.css.
 */
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

function Television() {
  return (
    <div className="nf-wrapper" aria-hidden="true">
      <div className="nf-main">
        <div className="nf-antenna">
          <div className="nf-antenna-shadow" />
          <div className="nf-a1" />
          <div className="nf-a1d" />
          <div className="nf-a2" />
          <div className="nf-a2d" />
          <div className="nf-a-base" />
        </div>
        <div className="nf-tv">
          <div className="nf-curve">
            <svg className="nf-curve-svg" viewBox="0 0 189.929 189.929">
              <path d="M70.343,70.343c-30.554,30.553-44.806,72.7-39.102,115.635l-29.738,3.951C-5.442,137.659,11.917,86.34,49.129,49.13 C86.34,11.918,137.664-5.445,189.928,1.502l-3.95,29.738C143.041,25.54,100.895,39.789,70.343,70.343z" />
            </svg>
          </div>
          <div className="nf-display">
            <div className="nf-screen-out">
              <div className="nf-screen-out1">
                <div className="nf-screen">
                  <span className="nf-label">NOT FOUND</span>
                </div>
                <div className="nf-screen-m">
                  <span className="nf-label">NOT FOUND</span>
                </div>
              </div>
            </div>
          </div>
          <div className="nf-lines">
            <div className="nf-line1" />
            <div className="nf-line2" />
            <div className="nf-line3" />
          </div>
          <div className="nf-buttons">
            <div className="nf-b1">
              <div />
            </div>
            <div className="nf-b2" />
            <div className="nf-speakers">
              <div className="nf-g1">
                <div className="nf-g11" />
                <div className="nf-g12" />
                <div className="nf-g13" />
              </div>
              <div className="nf-g" />
              <div className="nf-g" />
            </div>
          </div>
        </div>
        <div className="nf-bottom">
          <div className="nf-base1" />
          <div className="nf-base2" />
          <div className="nf-base3" />
        </div>
      </div>
      <div className="nf-404">
        <div className="nf-4041">4</div>
        <div className="nf-4042">0</div>
        <div className="nf-4043">4</div>
      </div>
    </div>
  );
}

export default function NotFound() {
  return (
    <main className="nf-page">
      <Television />
      <div className="nf-copy">
        <p className="lab">Error 404</p>
        <h1>Nothing on this channel</h1>
        <p>The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="nf-actions">
          <Link className="btn solid" href="/">
            Back home <b>→</b>
          </Link>
          <Link className="btn" href="/blog">
            Read the blog
          </Link>
        </div>
      </div>
    </main>
  );
}
