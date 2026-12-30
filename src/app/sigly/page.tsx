import type { Metadata, Viewport } from "next";
import { SiteNav } from "./SiteNav";
import s from "./sigly.module.css";

// The same Google Fonts stylesheet the static pages load (DM Sans, Inter, JetBrains Mono).
const FONTS =
  "https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,700;0,800;0,900;1,400&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap";

const URL = "https://tally.lll.mk/sigly";
const TITLE = "Sigly in Tally: phone wallet plus hardware signer";
const DESCRIPTION =
  "Tally is the Solana wallet on your phone. Sigly is a small hardware signer that holds your key. Tally builds the send, you approve it on Sigly.";

const SITE = "https://sigly.lll.mk/";
const MINI = `${SITE}mini/`;
const PQ = `${SITE}#post-quantum`;
const PROOF = "https://github.com/alexanxin/esp32-solana-signer/tree/main/docs/pq-proof";
const PQ_TX =
  "https://explorer.solana.com/tx/8dba7de662d62c4ab1f935e1640ccd9f855d0998ddfdf265ae01f559dca0b60f?cluster=custom&customUrl=https%3A%2F%2Fedgenet.solana.com";
const REPO = "https://github.com/alexanxin/esp32-solana-signer";
const FW = `${REPO}/releases/tag/v0.6.0`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Sigly",
    "Tally",
    "Solana hardware wallet",
    "open-source Solana hardware wallet",
    "ESP32 hardware wallet",
    "Solana wallet with hardware signer",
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
    modifiedTime: "2026-12-23",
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
        "Open-source firmware that turns an ESP32 board into a Solana hardware signer. Tally, the Solana wallet on your phone, builds the send and passes it to Sigly over Bluetooth; you approve it on Sigly and the key never leaves the device.",
      url: SITE,
      applicationCategory: "SecurityApplication",
      operatingSystem: "ESP32",
      license: "https://www.apache.org/licenses/LICENSE-2.0",
      isAccessibleForFree: true,
      sameAs: [REPO],
      image: "https://tally.lll.mk/sigly-sign-flow.png",
      featureList: [
        "Solana hardware signer on an ESP32 board",
        "Works with Tally over Bluetooth",
        "Every send shown on the device screen; press and hold to approve",
        "The key never leaves the device",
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
      dateModified: "2026-12-24",
      isPartOf: { "@id": "https://tally.lll.mk/#website" },
      about: { "@id": `${URL}#sigly` },
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Tally", item: "https://tally.lll.mk/" },
          { "@type": "ListItem", position: 2, name: "Sigly in Tally", item: URL },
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
        <div className={s.tag}>Sigly · with Tally</div>

        <h1 className={s.headline}>
          Tally and Sigly,
          <br />
          <em>working together.</em>
        </h1>

        <div className={s.byline}>Phone wallet &nbsp;·&nbsp; Hardware signer &nbsp;·&nbsp; Solana</div>

        <div className={s.body}>
          <p className={s.lead}>
            Tally is the wallet on your phone. Sigly is a small hardware signer that holds your key. Tally shows
            your balance and builds the send. Sigly is where you approve it.
          </p>

          <div className={s.hub}>
            <div className={s.hubLabel}>Everything about Sigly</div>
            <div className={s.hubTitle}>
              Sigly has its own site: the boards, the lock, post-quantum signing and what is tested.
            </div>
            <p>The full, up-to-date story lives there, so it only has to be kept right in one place.</p>
            <a className={s.hubBtn} href={SITE} target="_blank" rel="noopener">
              Go to the Sigly site ↗
            </a>
          </div>

          <h2 className={s.h2}>How a send works</h2>
          <p>
            You start a send in Tally. Tally passes it to Sigly over Bluetooth. Sigly shows the amount and the full
            address on its own screen, and you press and hold to approve. Sigly signs, and Tally sends it to the
            network. <strong>The key never leaves Sigly.</strong>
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

          <h2 className={s.h2}>Two boards</h2>
          <ul className={s.specs}>
            <li>
              <span className={s.specK}>Sigly</span>
              <span className={s.specV}>
                <strong>The one with a screen.</strong> It shows SOL sends, token sends and Jupiter swaps on its own screen, so you
                see what you sign. Keep small amounts on it for now.
              </span>
            </li>
            <li>
              <span className={s.specK}>Sigly Mini</span>
              <span className={s.specV}>
                <strong>The thumb-sized one, no screen.</strong> You check the send in your wallet app and press one
                button, so you trust your phone. Keep small amounts on it. Tally unlocks it with a passphrase.
              </span>
            </li>
          </ul>

          <p>
            Tally 1.19.0 unlocks the Sigly Mini: with a passphrase, or with your fingerprint if you tick the box,
            and you choose how fast it locks itself. The lock needs Sigly firmware{" "}
            <a href={FW} target="_blank" rel="noopener">v0.6.0</a>.
          </p>

          <div className={s.limits}>
            <div className={s.limitsTitle}>Before you put money on either board</div>
            <ul>
              <li>
                Keep small amounts on either board. Neither board has memory protection out of the box, and no outside
                security review has been done.
              </li>
              <li>
                The Sigly shows SOL sends, token sends and Jupiter swaps on its own screen. Anything else is blocked unless
                you switch on Unknown transactions, and then you sign after a 3-second hold without seeing the details.
              </li>
              <li>
                The Sigly Mini has no screen: you trust your phone, and the 24 recovery words pass through your computer
                at setup. A Mini set up before v0.6.0 has no passphrase.
              </li>
              <li>
                On the device, the Sigly wipes itself after 3 wrong tries and the Mini after 5. But a thief can copy the
                board&apos;s memory and guess your PIN or passphrase on their own computer, where no wipe applies. Use a
                long one. You type it once, then the board stays open until auto-lock (1, 2, 5 or 10
                minutes).
              </li>
              <li>
                Turning on memory protection can&apos;t be undone, and the web installer can&apos;t update that board
                afterwards. USB/JTAG stays open and secure boot is off.
              </li>
            </ul>
          </div>

          <div className={s.limits}>
            <div className={s.limitsTitle}>Preview, test network only</div>
            <ul>
              <li>
                Tally 1.19.0 has a preview of post-quantum sends: a tick box on the Sigly page in the app. It works on
                Solana&apos;s edgenet test network only, with the Sigly that has a screen, and never uses real money.
                It is not an everyday feature.
              </li>
            </ul>
          </div>

          <h2 className={s.h2}>Where to read more</h2>
          <ul className={s.links}>
            <li>
              <a href={SITE} target="_blank" rel="noopener">
                The Sigly site <span>github pages ↗</span>
              </a>
            </li>
            <li>
              <a href={MINI} target="_blank" rel="noopener">
                Sigly Mini <span>github pages ↗</span>
              </a>
            </li>
            <li>
              <a href={PQ} target="_blank" rel="noopener">
                Post-quantum signing on Sigly <span>github pages ↗</span>
              </a>
            </li>
            <li>
              <a href={PQ_TX} target="_blank" rel="noopener">
                A Sigly-signed post-quantum transaction on Edgenet, a test chain that may be reset <span>explorer ↗</span>
              </a>
            </li>
            <li>
              <a href={PROOF} target="_blank" rel="noopener">
                The same transaction&apos;s signed bytes, with an offline check <span>github ↗</span>
              </a>
            </li>
            <li>
              <a href={REPO} target="_blank" rel="noopener">
                Sigly&apos;s open-source code <span>github ↗</span>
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
