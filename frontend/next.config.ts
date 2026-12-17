import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The products pages used to live at /catalog. Old links and search results still lead there.
  async redirects() {
    return [{ source: "/catalog/:slug*", destination: "/products/:slug*", permanent: true }];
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
