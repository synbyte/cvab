/** @type {import('next').NextConfig} */
const withPWA = require("next-pwa")({
    dest: "public",
    register: true,
    skipWaiting: true,
    disable: process.env.NODE_ENV === "development", // Disable in dev mode
    // Avoid serving the offline shell for file/API navigations
    navigateFallbackDenylist: [/^\/api\//],
  });

  const nextConfig = withPWA({});

module.exports = nextConfig
