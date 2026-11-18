import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    agentUpgrade: "security",
  },
  images: {
    qualities: [75, 85],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
    ],
  },
  async rewrites() {
    return [
      // Direct policy rewrites
      {
        source: "/privacy-policy",
        destination: "/pages/privacy-policy",
      },
      {
        source: "/refund-policy",
        destination: "/pages/refund-policy",
      },
      {
        source: "/shipping-policy",
        destination: "/pages/shipping-policy",
      },
      {
        source: "/terms-of-service",
        destination: "/pages/terms-of-service",
      },

      // Hindi localization rewrites
      {
        source: "/hi",
        destination: "/",
      },
      {
        source: "/hi/collections/:handle*",
        destination: "/collections/:handle*",
      },
      {
        source: "/hi/products/:handle*",
        destination: "/products/:handle*",
      },
      {
        source: "/hi/contact",
        destination: "/contact",
      },
      {
        source: "/hi/pages/:handle*",
        destination: "/pages/:handle*",
      },
      {
        source: "/hi/:path*",
        destination: "/:path*",
      },
    ];
  },
};

export default nextConfig;
