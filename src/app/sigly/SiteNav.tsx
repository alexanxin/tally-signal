"use client";

import { useState } from "react";
import s from "./sigly.module.css";

// The same top bar as the static pages (story.html, screenshots.html), with the
// hamburger menu as a small client component instead of their inline script.
const links = [
  { href: "/story.html", label: "Story" },
  { href: "/screenshots.html", label: "Screenshots" },
  { href: "/sigly", label: "Sigly", current: true },
];

function XIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function SiteNav() {
  const [open, setOpen] = useState(false);

  return (
    <nav className={s.nav} aria-label="Main">
      <a className={s.navLogo} href="/">
        <span className={s.navLogoIcon}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/card-logo.png" alt="Tally" width={83} height={47} />
        </span>
        TALLY
      </a>

      <div className={s.navRight}>
        {links.map((l) => (
          <a
            key={l.href}
            className={l.current ? `${s.navLink} ${s.navLinkHighlight}` : s.navLink}
            href={l.href}
            aria-current={l.current ? "page" : undefined}
          >
            {l.label}
          </a>
        ))}
        <a className={`${s.navLink} ${s.navLinkHighlight}`} href="/api/download/android">
          Get Tally ↓
        </a>
        <a className={s.navIconLink} href="https://x.com/tallyvault" target="_blank" rel="noopener" aria-label="@tallyvault on X">
          <XIcon size={16} />
        </a>
      </div>

      <button
        type="button"
        className={open ? `${s.navHamburger} ${s.open}` : s.navHamburger}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="siglyMobileMenu"
        onClick={() => setOpen((v) => !v)}
      >
        <span />
        <span />
        <span />
      </button>

      <div id="siglyMobileMenu" className={open ? `${s.navMobileMenu} ${s.open}` : s.navMobileMenu}>
        {links.map((l) => (
          <a key={l.href} className={s.navLink} href={l.href} aria-current={l.current ? "page" : undefined}>
            {l.label}
          </a>
        ))}
        <a className={s.navLink} href="/api/download/android">Get Tally for Android ↓</a>
        <a className={s.navLink} href="https://x.com/tallyvault" target="_blank" rel="noopener">@tallyvault on X ↗</a>
      </div>
    </nav>
  );
}
