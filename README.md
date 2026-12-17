# tally-signal

**The website for [Tally](https://tally.lll.mk), a Solana wallet where your bank card is the key.**

Live at [tally.lll.mk](https://tally.lll.mk), deployed on Vercel from `main`.

---

## What Tally is now

Tally is a Solana wallet for Android. You sign in one of two ways:

- **Phone vault.** Tap any contactless bank card (or a Tally NFC tag) and add your fingerprint. The signing key is rebuilt in RAM for under half a second and wiped. No seed phrase is stored on the phone.
- **Sigly.** Our own hardware signer. The key stays on the device, and you approve every payment on its screen. Tally is its companion app.

Version 1.18.0 (December 2026) made Tally a pure wallet. The agent features (agent budgets, session wallets, Telegram approvals, x402 payments from the app) are retired. This site no longer has any of that: the paid signal endpoints, x402, attestation, the integration and x402 pages and the pitch deck are all gone, and the repo is only the Tally and Sigly website. (The repo name `tally-signal` is a leftover from the agent days.)

---

## Website pages

| File | URL | What it is |
|------|-----|------------|
| `public/start.html` | `/` | Home: parallax hero, how it works, Sigly, why agents are gone, what's new, dev log, roadmap, waitlist |
| `public/screenshots.html` | `/screenshots.html` | App screenshots (list at the bottom of the file, images in `public/screenshots/`) |
| `public/story.html` | `/story.html` | The story behind Tally |

Assets:

- `public/hero/`: the layered hero scene (`*.webp` at 1152px, `*-768.webp` for phones). All layers share one 1152×864 canvas so they stay aligned. The phone layer carries a real app screenshot.
- `public/tally-debug.apk` and `public/tally-debug-mock-nfc.apk`: the current Android builds. Replace both on every release, and update the version in the Download menu, the update notice and the dev log in `start.html`.
- `public/spr-status.json`: kill switch the app reads for the private balance feature (`depositsEnabled`, `sendsEnabled` per network).

---

## Routes the site uses

**`GET /api/download/{variant}`** is a counted download. It increments a Vercel KV counter, then 307-redirects to the APK. Variants: `android` (real card required) and `android-mock` (simulated tap). The counter and the optional notification email run in an `after()` block, so the redirect goes out immediately and neither a KV outage nor SMTP latency can delay the download.

**`POST /api/report`** is the bug report button (`public/report-widget.js`, on every page). It forwards the report to Telegram with `TG_TOKEN` and `TG_REPORT_CHAT_ID`, and answers 503 when they are missing.

**`GET /api/stats`** returns the download counts for the operator. Send the key as a header (the old `?key=` query string no longer works):

```bash
curl -H "Authorization: Bearer $STATS_API_KEY" https://tally.lll.mk/api/stats
```

It needs `STATS_API_KEY` and answers 503 without it.

**`POST /api/waitlist`** is the website signup. It validates the email and notifies the operator over SMTP. Backs the waitlist form on every page, and includes a honeypot field for basic bot filtering.

With KV configured, requests are limited per IP per hour (waitlist 5, report 10, stats 20) and the waitlist welcome email goes to an address at most once a day. Without KV nothing is limited.

**Environment variables**:

| Variable | Used by | Description |
|----------|---------|-------------|
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | download counter, rate limits | Vercel KV (Upstash Redis). Best-effort; downloads and forms work even if KV is unavailable. |
| `EMAIL_SERVER_HOST` / `_PORT` / `_USER` / `_PASSWORD` | waitlist, download notify | SMTP transport (nodemailer). |
| `EMAIL_FROM` | waitlist, download notify | From address for outgoing mail. |
| `WAITLIST_TO_EMAIL` | waitlist, download notify | Operator inbox for signup and download notifications. |
| `TG_TOKEN`, `TG_REPORT_CHAT_ID` | bug report | Telegram bot token and chat for incoming reports. |
| `STATS_API_KEY` | stats | Shared secret for `/api/stats`. |
| `DOWNLOAD_EMAIL_NOTIFY` | download | Set `true` to email the operator on each download. Default off. Flip off once downloads get noisy. |

---

## Deploy

Standard Next.js on Vercel. Set environment variables in the Vercel dashboard. `/` redirects to `/start.html`.

```bash
npm install
npm run dev    # local dev server
npm run build  # production build
```

---

## Related

- **Tally app**: [github.com/alexanxin/tally-vault](https://github.com/alexanxin/tally-vault) (private)
