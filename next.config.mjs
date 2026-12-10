/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow the API route to be called cross-origin (agent running locally)
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, POST, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type, X-Tally-Session" },
        ],
      },
      {
        // Tally's private balance kill switch: read by the app on every mainnet deposit or
        // send. Set a value to false and redeploy to pause it for everyone. Never cached.
        source: "/spr-status.json",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
    ];
  },
  // The home page is the static public/start.html. Serve it at "/" (one URL for search
  // engines and shared links) and send old /start.html links there permanently.
  async redirects() {
    return [
      { source: "/start.html", destination: "/", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/start.html" },
      ],
      afterFiles: [
        { source: "/deck", destination: "/deck.html" },
      ],
    };
  },
};

export default nextConfig;
