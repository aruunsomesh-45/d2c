import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  transpilePackages: ["pg"],
  reactStrictMode: true,
  poweredByHeader: false,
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
  async headers() {
    // Baseline browser protections for every page and API response.
    // X-Frame-Options allows our own pages to embed themselves but blocks clickjacking from other sites.
    // Permissions-Policy turns off camera, microphone and location for this site, since nothing here uses them.
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // Content-Security-Policy in report-only mode: violations appear in the browser console, nothing is blocked yet.
          // Once the console is clean on checkout and product pages, rename this key to "Content-Security-Policy".
          {
            key: "Content-Security-Policy-Report-Only",
            value: [
              "default-src 'self'",
              "script-src https://connect.facebook.net 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://cdn.shopify.com https://www.googletagmanager.com https://www.google-analytics.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://api.fontshare.com",
              "font-src 'self' https://fonts.gstatic.com https://cdn.fontshare.com data:",
              "img-src https://www.facebook.com 'self' data: blob: https://cdn.shopify.com https://images.unsplash.com https://placehold.co https://*.razorpay.com",
              "media-src 'self' blob: https://cdn.shopify.com",
              "connect-src https://www.facebook.com https://connect.facebook.net 'self' https://api.razorpay.com https://lumberjack.razorpay.com https://*.myshopify.com https://cdn.shopify.com https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://www.googletagmanager.com",
              "frame-src https://api.razorpay.com https://checkout.razorpay.com https://www.openstreetmap.org",
              "frame-ancestors 'self'",
              "base-uri 'self'",
              "form-action 'self' https://api.razorpay.com",
            ].join("; "),
          },
        ],
      },
    ];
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
