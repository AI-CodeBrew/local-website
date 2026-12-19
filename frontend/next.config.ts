import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The products pages used to live at /catalog. Old links and search results still lead there.
  async redirects() {
    return [{ source: "/catalog/:slug*", destination: "/products/:slug*", permanent: true }];
  },
  // PostHog traffic goes through our own domain (see src/instrumentation-client.ts), so fewer ad
  // blockers stop it. PostHog's own paths end in "/", which the site takes off and this puts back.
  async rewrites() {
    return [
      { source: "/lbx/static/:path*", destination: "https://us-assets.i.posthog.com/static/:path*" },
      { source: "/lbx/array/:path*", destination: "https://us-assets.i.posthog.com/array/:path*" },
      { source: "/lbx/:path*", destination: "https://us.i.posthog.com/:path*/" },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "fdawxyveakvhmsajcjye.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "cdn.thelocalbaba.com",
      },
    ],
  },
};

export default nextConfig;
