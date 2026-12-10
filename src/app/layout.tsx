import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tally · Solana wallet where your bank card is the key",
  description: "A Solana wallet with no seed phrase on your phone. Sign with your bank card and fingerprint, or with Sigly, our hardware signer.",
  metadataBase: new URL("https://tally.lll.mk"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
