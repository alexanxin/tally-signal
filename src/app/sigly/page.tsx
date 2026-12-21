import type { Metadata, Viewport } from "next";
import { SiteNav } from "./SiteNav";
import s from "./sigly.module.css";

// The same Google Fonts stylesheet the static pages load (DM Sans, Inter, JetBrains Mono).
const FONTS =
  "https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,700;0,800;0,900;1,400&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap";

const URL = "https://tally.lll.mk/sigly";
const TITLE = "Sigly: post-quantum Solana hardware wallet (ML-DSA-44)";
const DESCRIPTION =
  "Sigly, an open-source ESP32 Solana hardware wallet, signs post-quantum ML-DSA-44 (Dilithium, SIMD-0759) transactions in ~60 ms. Finalized on Solana Edgenet.";

const REPO = "https://github.com/alexanxin/esp32-solana-signer";
const RELEASE = "https://github.com/alexanxin/esp32-solana-signer/releases/tag/v0.5.0";
const PQ_DOC = "https://github.com/alexanxin/esp32-solana-signer/blob/main/docs/post-quantum.md";
const TX_SIG = "12a30c59d4daa2b7f4722290f73a4414db2a8411e7d0c1d586e580eb4c403990";
const TX_URL = `https://explorer.solana.com/tx/${TX_SIG}?cluster=custom&customUrl=https%3A%2F%2Fedgenet.solana.com`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "post-quantum Solana wallet",
    "open-source Solana hardware wallet",
    "open-source hardware wallet",
    "quantum-resistant hardware wallet",
    "post-quantum crypto wallet",
    "post-quantum hardware wallet",
    "ML-DSA wallet",
    "ML-DSA-44",
    "FIPS 204",
    "Dilithium Solana",
    "CRYSTALS-Dilithium",
    "SIMD-0759",
    "Falcon-512",
    "Solana hardware wallet",
    "ESP32 hardware wallet",
    "Sigly",
    "Tally",
  ],
  alternates: { canonical: URL },
  icons: { icon: [{ url: "/favicon.ico" }, { url: "/favicon-32.png", type: "image/png", sizes: "32x32" }], apple: "/apple-touch-icon.png" },
  openGraph: {
    type: "article",
    url: URL,
    siteName: "Tally",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
    publishedTime: "2026-12-21",
  },
  twitter: {
    card: "summary_large_image",
    site: "@tallyvault",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = { themeColor: "#0b0f14" };

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": `${URL}#sigly`,
      name: "Sigly",
      description:
        "Open-source firmware that turns an ESP32 touchscreen board into a Solana hardware wallet. Works as a Ledger over Bluetooth with Phantom, Solflare and Jupiter Mobile, and signs post-quantum ML-DSA-44 (FIPS 204) transactions on Solana's Edgenet.",
      url: URL,
      applicationCategory: "SecurityApplication",
      operatingSystem: "ESP32",
      softwareVersion: "0.5.0",
      license: "https://www.apache.org/licenses/LICENSE-2.0",
      isAccessibleForFree: true,
      downloadUrl: RELEASE,
      releaseNotes: RELEASE,
      sameAs: [REPO],
      image: "https://tally.lll.mk/sigly-sign-flow.png",
      featureList: [
        "Solana hardware wallet on an ESP32 touchscreen board",
        "Seen as a Ledger over Bluetooth by Phantom, Solflare and Jupiter Mobile",
        "Ed25519 signing on Solana mainnet",
        "ML-DSA-44 (FIPS 204) post-quantum signing, Solana SIMD-0759, on Edgenet",
        "Falcon-512 signing for an experimental vault",
        "Every send shown on the device screen; press and hold to approve",
        "Post-quantum key derived from the same 24 recovery words",
      ],
      publisher: { "@id": "https://tally.lll.mk/#org" },
    },
    {
      "@type": "WebPage",
      "@id": `${URL}#page`,
      url: URL,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "en",
      datePublished: "2026-12-21",
      isPartOf: { "@id": "https://tally.lll.mk/#website" },
      about: { "@id": `${URL}#sigly` },
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Tally", item: "https://tally.lll.mk/" },
          { "@type": "ListItem", position: 2, name: "Sigly", item: URL },
        ],
      },
    },
  ],
};

export default function SiglyPage() {
  return (
    <div className={s.page}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href={FONTS} precedence="default" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <SiteNav />

      <main className={s.article}>
        <div className={s.tag}>Sigly · 21 December 2026</div>

        <h1 className={s.headline}>
          Post-quantum Solana signing,
          <br />
          <em>on a real hardware wallet.</em>
        </h1>

        <div className={s.byline}>ML-DSA-44 &nbsp;·&nbsp; SIMD-0759 &nbsp;·&nbsp; Sigly v0.5.0</div>

        <div className={s.body}>
          <p className={s.lead}>
            On 21 December 2026, Sigly signed a Solana transaction with <span className={s.nb}>ML-DSA-44</span>, a post-quantum signature.
            We approved it on Sigly&apos;s screen, it was sent over Bluetooth, and Solana&apos;s Edgenet
            finalized it.
          </p>

          <div className={s.proof}>
            <div className={s.proofLabel}>Finalized on Edgenet</div>
            <div className={s.proofHash}>{TX_SIG}</div>
            <a className={s.proofLink} href={TX_URL} target="_blank" rel="noopener">
              See the ML-DSA-44 transaction on Solana Explorer ↗
            </a>
          </div>

          <h2 className={s.h2}>Sigly, an open-source Solana hardware wallet on an ESP32 board</h2>
          <p>
            Sigly turns a cheap ESP32 touchscreen board, the one people call the CYD, into a Solana hardware wallet.
            Phantom, Solflare and Jupiter Mobile see it as a Ledger over Bluetooth. It works on Solana mainnet today,
            with normal Ed25519 signatures. It is open source, and it is in beta.
          </p>
          <p>
            <strong>The key never leaves the board.</strong> Every send is shown on its screen, and you press and
            hold to approve it.
          </p>

          <figure className={s.figure}>
            {/* Plain img, as on the static pages: one 50 KB PNG, no optimizer needed. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sigly-sign-flow.png"
              width={2120}
              height={720}
              loading="lazy"
              decoding="async"
              alt="Four Sigly screens: a 0.01 SOL send with the full address, the hold-to-sign ring filling, signing, and the signed receipt"
            />
            <figcaption>A send on Sigly: check the amount and the address, press and hold, done.</figcaption>
          </figure>

          <h2 className={s.h2}>ML-DSA-44, the post-quantum signature in Solana&apos;s SIMD-0759</h2>
          <p>
            ML-DSA-44 is a signature standard, FIPS 204. It used to be called CRYSTALS-Dilithium. Solana&apos;s
            typed-signer proposal, <span className={s.mono}>SIMD-0759</span>, uses it as its post-quantum signature.
          </p>
          <p>
            Sigly signed a Solana v2 transaction with it. The whole path is the normal one: the transaction is shown
            on Sigly&apos;s screen, you approve it there, the signature goes over Bluetooth, and the network checks it.
          </p>
          <p>
            So on Edgenet, Sigly is a quantum-resistant hardware wallet: it signs with a post-quantum key, and that
            key never leaves the board either. It also signs Falcon-512 (FIPS 206 draft) for an experimental vault.
          </p>

          <h2 className={s.h2}>Post-quantum signing on an ESP32: the numbers</h2>
          <p>All numbers come from the board itself: a classic ESP32 at 240 MHz, with no PSRAM.</p>
          <ul className={s.specs}>
            <li>
              <span className={s.specK}>Signing</span>
              <span className={s.specV}>
                <strong>About 60 ms</strong> most of the time. 36 to 302 ms over 5 runs.
              </span>
            </li>
            <li>
              <span className={s.specK}>Key</span>
              <span className={s.specV}>
                Made from the same 24 recovery words in <strong>about 100 ms</strong>. There is no second backup to keep.
              </span>
            </li>
            <li>
              <span className={s.specK}>Secret key</span>
              <span className={s.specV}>
                In memory only while one signature is made, then wiped.
              </span>
            </li>
            <li>
              <span className={s.specK}>Stack</span>
              <span className={s.specV}>About 12 KB.</span>
            </li>
            <li>
              <span className={s.specK}>Firmware</span>
              <span className={s.specV}>About 24 KB more.</span>
            </li>
            <li>
              <span className={s.specK}>Transaction</span>
              <span className={s.specV}>3,898 bytes, signed.</span>
            </li>
          </ul>

          <h2 className={s.h2}>Limits of post-quantum signing today</h2>
          <div className={s.limits}>
            <div className={s.limitsTitle}>Read this before you try it</div>
            <ul>
              <li>
                Post-quantum signing is for test networks only (Edgenet). Solana mainnet does not accept ML-DSA
                signatures yet.
              </li>
              <li>Sigly has not been audited.</li>
              <li>Sigly is in beta.</li>
            </ul>
          </div>

          <h2 className={s.h2}>Post-quantum sends in Tally, through Sigly</h2>
          <p>
            Tally is the phone wallet that works with Sigly. Post-quantum sends through Sigly are coming to Tally
            next. Until then, Tally sends from Sigly with Ed25519 on mainnet, and you approve each one on the
            device. <a href="/#sigly">How Tally and Sigly work together</a>.
          </p>

          <h2 className={s.h2}>Sigly code, release and post-quantum notes</h2>
          <ul className={s.links}>
            <li>
              <a href={REPO} target="_blank" rel="noopener">
                Sigly&apos;s open-source code on GitHub <span>github ↗</span>
              </a>
            </li>
            <li>
              <a href={RELEASE} target="_blank" rel="noopener">
                Sigly v0.5.0 release <span>github ↗</span>
              </a>
            </li>
            <li>
              <a href={PQ_DOC} target="_blank" rel="noopener">
                How Sigly signs with ML-DSA-44 and Falcon-512 <span>docs ↗</span>
              </a>
            </li>
            <li>
              <a href={TX_URL} target="_blank" rel="noopener">
                The ML-DSA-44 transaction on Edgenet <span>explorer ↗</span>
              </a>
            </li>
          </ul>
        </div>
      </main>

      <footer className={s.footer}>
        <div className={s.footerLinks}>
          <a className={s.footerLink} href="/">Home</a>
          <a className={s.footerLink} href="/story.html">Story</a>
          <a className={s.footerLink} href="/screenshots.html">Screenshots</a>
          <a className={s.footerLink} href={REPO} target="_blank" rel="noopener">Sigly repo</a>
          <a className={s.footerLink} href="https://x.com/tallyvault" target="_blank" rel="noopener">@tallyvault</a>
        </div>
        <div className={s.footerBuilt}>Tally · Sigly · Solana · 2026</div>
      </footer>
    </div>
  );
}
