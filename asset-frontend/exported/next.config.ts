import type { NextConfig } from "next";
 
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: false,

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },

  // Production builds drop console.log/info/debug (about 600 calls print record data
  // in the browser console). console.error and console.warn stay for diagnostics.
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production" ? { exclude: ["error", "warn"] } : false,
  },
  /* config options here */
  // appDir: true,

  eslint: {
    ignoreDuringBuilds: true,
  },

  typescript: {
    ignoreBuildErrors: true,
  },
};
 
export default nextConfig;