/** @type {import('next').NextConfig} */
const defaultPwaCache = require("next-pwa/cache");

const withPWA = require("next-pwa")({
    dest: "public",
    register: true,
    skipWaiting: true,
    disable: process.env.NODE_ENV === "development", // Disable in dev mode
    // Avoid serving the offline shell for file/API navigations
    navigateFallbackDenylist: [/^\/api\//],
    // Never cache document HTML from /api/files (reprocess updates storage often)
    runtimeCaching: [
      {
        urlPattern: ({ url }) =>
          url.pathname.startsWith("/api/files/") ||
          url.pathname.startsWith("/view/"),
        handler: "NetworkOnly",
        method: "GET",
      },
      ...defaultPwaCache,
    ],
  });

  const nextConfig = withPWA({});

module.exports = nextConfig
