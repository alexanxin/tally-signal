# tally-signal

**The website for [Tally](https://tally.lll.mk), a Solana wallet where your bank card is the key.**

Live at [tally.lll.mk](https://tally.lll.mk), deployed on Vercel from `main`.

---

## What Tally is now

Tally is a Solana wallet for Android. You sign in one of two ways:

- **Phone vault.** Tap any contactless bank card (or a Tally NFC tag) and add your fingerprint. The signing key is rebuilt in RAM for under half a second and wiped. No seed phrase is stored on the phone.
- **Sigly.** Our own hardware signer. The key stays on the device, and you approve every payment on its screen. Tally is its companion app.

Version 1.18.0 (December 2026) made Tally a pure wallet. The agent features (agent budgets, session wallets, Telegram approvals, x402 payments from the app) are retired. The server endpoints that served them still run, and are documented under [Legacy endpoints](#legacy-endpoints) for anyone who built against them.

---

## Website pages

| File | URL | What it is |
|------|-----|------------|
| `public/start.html` | `/` | Home: parallax hero, how it works, Sigly, why agents are gone, what's new, dev log, roadmap, waitlist |
| `public/screenshots.html` | `/screenshots.html` | App screenshots (list at the bottom of the file, images in `public/screenshots/`) |
| `public/story.html` | `/story.html` | The story behind Tally |
| `public/deck.html` | `/deck.html` | Pitch deck |
| `public/integration.html`, `public/x402.html` | same | Agent-era pages, kept online but no longer linked from the home nav |

Assets:

- `public/hero/`: the layered hero scene (`*.webp` at 1152px, `*-768.webp` for phones). All layers share one 1152×864 canvas so they stay aligned. The phone layer carries a real app screenshot.
- `public/tally-debug.apk` and `public/tally-debug-mock-nfc.apk`: the current Android builds. Replace both on every release, and update the version in the Download menu, the update notice and the dev log in `start.html`.
- `public/spr-status.json`: kill switch the app reads for the private balance feature (`depositsEnabled`, `sendsEnabled` per network).

---

## Routes the site uses

**`GET /api/download/{variant}`** is a counted download. It increments a Vercel KV counter, then 307-redirects to the APK. Variants: `android` (real card required) and `android-mock` (simulated tap). The counter and the optional notification email run in an `after()` block, so the redirect goes out immediately and neither a KV outage nor SMTP latency can delay the download.

**`POST /api/report`** is the bug report button (`public/report-widget.js`, on every page). It forwards the report to Telegram with `TG_TOKEN` and `TG_REPORT_CHAT_ID`, and answers 503 when they are missing.

**`GET /api/stats?key=…`** returns the download counts for the operator. It needs `STATS_API_KEY` and answers 503 without it.

**`POST /api/waitlist`** is the website signup. It validates the email and notifies the operator over SMTP. Backs the waitlist form on every page, and includes a honeypot field for basic bot filtering.

**Environment variables** (the `SIGNAL_*` ones are under [Legacy endpoints](#legacy-endpoints)):

| Variable | Used by | Description |
|----------|---------|-------------|
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | download counter | Vercel KV (Upstash Redis). The counter is best-effort; downloads work even if KV is unavailable. |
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

## Legacy endpoints

These served Tally's agent features before 1.18.0. They still work, but the app no longer uses them. That covers `/api/signal`, `/api/attest/*` and the `/api/x402/*` facilitator routes.

### x402 signal: try it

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

---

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

---

### Route

`src/app/api/signal/route.ts` is the full handler.

**Environment variables:**

| Variable | Default | Description |
|----------|---------|-------------|
| `SOLANA_RPC_URL` | mainnet public | Solana RPC endpoint |
| `SIGNAL_PAYMENT_WALLET` | *(required for on-chain mode)* | Destination USDC wallet |
| `SIGNAL_PAYMENT_AMOUNT` | `0.1` | Required payment in USDC |
| `SIGNAL_MIN_BALANCE` | `0.5` | Min session balance for proof-of-authorization mode |
| `SIGNAL_TX_MAX_AGE` | `300` | Max transaction age in seconds (replay protection) |

**Two verification modes:**

- **On-chain settlement** (when `SIGNAL_PAYMENT_WALLET` is set): verifies an actual on-chain USDC transfer to the payment wallet. Real money moves.
- **Proof-of-authorization** (no `SIGNAL_PAYMENT_WALLET`): verifies the session wallet holds at least `SIGNAL_MIN_BALANCE` USDC. Useful for testing against devnet.

---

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

## Related

- **Tally app**: [github.com/alexanxin/tally-vault](https://github.com/alexanxin/tally-vault) (private)
