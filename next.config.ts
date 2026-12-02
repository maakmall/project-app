import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Neon Object Storage (public bucket "portfolio-media").
    remotePatterns: [{ protocol: "https", hostname: "**.aws.neon.tech", pathname: "/portfolio-media/**" }],
  },
  experimental: {
    serverActions: {
      // Application images are up to 4 MB; leave room for the multipart overhead.
      bodySizeLimit: "4.4mb",
    },
  },
};

export default nextConfig;
