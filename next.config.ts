import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/webp"],
    qualities: [60, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/category-images/**",
      },
    ],
  },
  reactStrictMode: true,
  devIndicators: false,
  // The Supabase URL and publishable key are intentionally available to the
  // browser client. Vercel does not require the NEXT_PUBLIC_ prefix when a
  // value is explicitly passed through this configuration.
  env: {
    NEXT_SUPABASE_URL: process.env.NEXT_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  },
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "zapiboo.com" }],
      destination: "https://www.zapiboo.com/:path*",
      permanent: true,
    }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
