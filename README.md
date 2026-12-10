# tally-signal

**Website and API for [Tally](https://github.com/alexanxin/tally-vault), the Android wallet where your bank card is the key.**

Live at [tally.lll.mk](https://tally.lll.mk), deployed on Vercel.

---

## What it is

Tally turns the contactless card already in your pocket into a hardware key: tap the card over NFC, add your fingerprint, sign. Since version 1.18.0 you can also sign on **Sigly**, our own hardware signer, paired over Bluetooth. Either way, no seed phrase lives on the phone. Solana mainnet.

This repo holds:

1. **The website**: static pages in `public/` (home with the parallax desk hero, story, screenshots, deck), the APK downloads, and the waitlist.
2. **Site API routes**: counted downloads, waitlist signup, the bug-report widget, a private stats endpoint, and the private balance kill switch the app reads.
3. **Agent-era endpoints**: Tally started as an approval layer for AI agents that spend money. It is now a wallet, and only a wallet. The x402 and attestation endpoints from that period are still deployed and documented [below](#agent-era-endpoints), but the site no longer leads with them.

---

## Website pages

| File | URL | Notes |
|------|-----|-------|
| `public/start.html` | `/` and `/start.html` | Home. `src/app/page.tsx` redirects `/` here. Hero images in `public/hero/`. |
| `public/story.html` | `/story.html` | Why the card is the key. |
| `public/screenshots.html` | `/screenshots.html` | App screenshots (`public/screenshots/`). |
| `public/deck.html` | `/deck` and `/deck.html` | Pitch deck. `/deck` is a rewrite in `next.config.mjs`. `public/deck.pdf` is the PDF copy. |
| `public/integration.html` | `/integration.html` | Agent integration guide (agent-era, linked from the footer). |
| `public/x402.html` | `/x402.html` | x402 explainer (agent-era, no longer linked from home). |

The APKs live in `public/` (`tally-debug.apk`, `tally-debug-mock-nfc.apk`) and are linked through the counted download route below, never directly. `public/report-widget.js` is the bottom-right report button on every page.

---

## Site routes

**`GET /api/download/{variant}`** is a counted download. It increments a Vercel KV counter, then 307-redirects to the APK. Variants: `android` (real card required) and `android-mock` (simulated tap, for phones without NFC). The counter and the optional notification email run in an `after()` block, so the redirect goes out immediately and neither a KV outage nor SMTP latency can delay the download.

**`POST /api/waitlist`** is the website signup. It validates the email and notifies the operator over SMTP. Backs the waitlist form on every page, and includes a honeypot field for basic bot filtering.

**`POST /api/report`** receives reports from the site's report widget and forwards them to a Telegram chat. The bot token stays server-side.

**`GET /api/stats?key=<STATS_API_KEY>`** is a private operator endpoint that returns the download counts. Returns 503 when the key or KV is not configured. The counts deliberately stay off the public pages.

**`/spr-status.json`** is the private balance kill switch. The app reads it on every mainnet deposit or send. Set a value to `false` and redeploy to pause the feature for everyone. Served with `no-store` and open CORS (`next.config.mjs`).

**Environment variables:**

| Variable | Used by | Description |
|----------|---------|-------------|
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | download counter, stats | Vercel KV (Upstash Redis). `UPSTASH_REDIS_REST_URL` / `_TOKEN` also work. Best-effort; downloads work without it. |
| `EMAIL_SERVER_HOST` / `_PORT` / `_USER` / `_PASSWORD` / `_SECURE` | waitlist, download notify | SMTP transport (nodemailer). |
| `EMAIL_FROM` | waitlist, download notify | From address for outgoing mail. |
| `WAITLIST_TO_EMAIL` | waitlist, download notify | Operator inbox for signup and download notifications. |
| `WAITLIST_DEBUG` | waitlist | Set `1` to return the SMTP error in the response. Debug only. |
| `DOWNLOAD_EMAIL_NOTIFY` | download | Set `true` to email the operator on each download. Default off. |
| `TG_TOKEN`, `TG_REPORT_CHAT_ID` | report | Telegram bot token and target chat. |
| `REPORT_ALLOWED_ORIGIN` | report | CORS origin for the report widget. Default `*`. |
| `STATS_API_KEY` | stats | Shared secret for `/api/stats`. |

---

## Agent-era endpoints

These routes are still live. They come from Tally's earlier role as a human-approval layer for agent payments.

| Route | What it does |
|-------|--------------|
| `GET /api/signal` | Paywalled demo signal: 402 with payment instructions, pay 0.1 USDC on-chain, retry with the tx signature. |
| `POST /api/attest/verify` | Server-side verifier for Tally Proof-of-Presence tokens. |
| `POST /api/attest/verify-authority` | Verifier for the spend-authority attestation (domain `tally.spend-auth.v1`): "human H authorized agent A to spend up to X until T". |
| `GET /api/x402/supported` | x402 facilitator discovery. v0: `exact` scheme on solana-devnet. |
| `POST /api/x402/verify` | x402 facilitator verify. Never signs or broadcasts. |
| `POST /api/x402/settle` | x402 facilitator settle: re-verify, co-sign as fee payer, broadcast. Optionally binds a spend-authority attestation to the payment. |
| `GET /api/x402/demo` | A live x402-paywalled resource settled by the facilitator above, for testing an unmodified x402 client. |

**Environment variables:**

| Variable | Default | Description |
|----------|---------|-------------|
| `SOLANA_RPC_URL` | mainnet public | Solana RPC endpoint |
| `SOLANA_DEVNET_RPC_URL` | `api.devnet.solana.com` | RPC for the x402 facilitator and verify-authority |
| `X402_FACILITATOR_SECRET` | *(required)* | Facilitator fee-payer key. Without it the `/api/x402/*` routes answer `facilitator_not_configured`. |
| `X402_DEMO_PAY_TO` | facilitator pubkey | Recipient for `/api/x402/demo` |
| `SIGNAL_PAYMENT_WALLET` | *(required for on-chain mode)* | Destination USDC wallet for `/api/signal` |
| `SIGNAL_PAYMENT_AMOUNT` | `0.1` | Required payment in USDC |
| `SIGNAL_MIN_BALANCE` | `0.5` | Min session balance for proof-of-authorization mode |
| `SIGNAL_TX_MAX_AGE` | `300` | Max transaction age in seconds (replay protection) |

**Two verification modes for `/api/signal`:**

- **On-chain settlement** (when `SIGNAL_PAYMENT_WALLET` is set): verifies an actual on-chain USDC transfer to the payment wallet. Real money moves.
- **Proof-of-authorization** (no `SIGNAL_PAYMENT_WALLET`): verifies the session wallet holds at least `SIGNAL_MIN_BALANCE` USDC. Useful for testing against devnet.

### Try it

```bash
curl https://tally.lll.mk/api/signal
```

Returns a self-documenting 402:

```json
{
  "error": "payment_required",
  "message": "This endpoint requires on-chain USDC payment to the Tally signal wallet.",
  "payment_amount": 0.1,
  "currency": "USDC",
  "payment_wallet": "Cz7cUcYS...",
  "how_to_pay": "Send 0.1 USDC to Cz7cUcYS..., then retry with headers: X-Tally-Session: <pubkey> and X-Tally-Tx: <tx_signature>"
}
```

Pay, then retry:

```bash
curl https://tally.lll.mk/api/signal \
  -H "X-Tally-Session: <your_session_pubkey>" \
  -H "X-Tally-Tx: <tx_signature>"
```


### x402 flow

```
Agent -> GET /api/signal
      <- 402 { payment_wallet, payment_amount, how_to_pay }

Agent -> send 0.1 USDC on-chain to payment_wallet

Agent -> GET /api/signal
         X-Tally-Session: <pubkey>
         X-Tally-Tx: <tx_signature>
      <- 200 { ok: true, signal: { ... } }
```

The server polls the RPC node up to 4 times (8 seconds) to handle propagation lag. Once confirmed, it verifies the destination ATA is owned by the payment wallet, the mint is USDC, the amount meets the minimum, and the transaction is not older than 5 minutes (replay protection).


### Proof-of-Presence verification

`POST /api/attest/verify` runs the full server-side verification flow for a Tally Proof-of-Presence token. x402 gateways and agent-payment counterparties can call this once instead of re-implementing the verifier themselves.

The signature on a PoP token only proves "someone with this secret key signed these bytes." A serious verifier needs more. This endpoint runs the five checks documented in [tally-vault README → Proof of Presence](https://github.com/alexanxin/tally-vault#proof-of-presence):

1. Ed25519 signature against the **expected vault pubkey** (which the caller supplies out-of-band, never trusted from the token itself).
2. Cross-check that the payload's `vault` field equals the expected vault, which catches substitution by a malicious intermediary.
3. Optional binding: payload `session` equals the session pubkey the agent is presenting from.
4. On-chain settlement: fetches `txSig` and confirms a real USDC or SOL transfer of `amount` from `vault` to `session` actually landed. This is the load-bearing check; money moved.
5. Freshness: payload `ts` is within `ttlSeconds` of now.

Nonce dedup (step 6 in the README) is verifier-side policy and lives wherever you consume the verified token.

#### Request

```bash
curl -X POST https://tally.lll.mk/api/attest/verify \
  -H "Content-Type: application/json" \
  -d '{
    "token": { "payload": "...", "sig": "...", "vaultPubkey": "..." },
    "expectedVault": "<base58 vault pubkey, anchored out-of-band>",
    "expectedSession": "<base58 session pubkey, optional>",
    "verifySettlement": true,
    "ttlSeconds": 86400
  }'
```

| Field              | Required | Notes                                                                 |
|--------------------|----------|-----------------------------------------------------------------------|
| `token`            | yes      | The PoP token, either as an object or a JSON string of one.          |
| `expectedVault`    | yes      | Base58 vault pubkey. The trust anchor. Never trusted from the token. |
| `expectedSession`  | no       | When set, payload session must match exactly.                        |
| `verifySettlement` | no       | Defaults `true`. Set `false` to skip the on-chain RPC fetch.         |
| `ttlSeconds`       | no       | Defaults 86400 (24h). Older tokens are rejected as `stale`.          |

#### Response

```jsonc
// 200, fully verified
{
  "valid": true,
  "checks": {
    "signature":    "ok",
    "vaultMatch":   "ok",
    "sessionMatch": "ok" | "skipped",
    "settlement":   "ok" | "skipped",
    "freshness":    "ok"
  },
  "payload":    { "vault": "...", "session": "...", "amount": 0.1, ... },
  "settlement": { "txSig": "...", "amount": 0.1, "destination": "...", "blockTime": ... },
  "note": "Nonce dedup (step 7) is verifier-side policy; this endpoint does not maintain a seen-set across requests."
}

// 200, any check failed
{
  "valid": false,
  "reason": "sig_verify_failed" | "vault_mismatch" | "session_mismatch"
          | "stale" | "tx_not_found_after_4_attempts" | "no_matching_transfer_in_tx" | ...,
  "checks": { ... },
  "payload": { ... }       // present once signature has cleared
}
```

`GET /api/attest/verify` returns the request schema as JSON with HTTP 405; useful for `curl`-ing the docs.


---

## Deploy

Standard Next.js on Vercel. Set environment variables in the Vercel dashboard.

```bash
npm install
npm run dev    # local dev server
npm run build  # production build
```

---

## Related

- **Tally app (Android)**: [github.com/alexanxin/tally-vault](https://github.com/alexanxin/tally-vault)
- **Website**: [tally.lll.mk](https://tally.lll.mk)
