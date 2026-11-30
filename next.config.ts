import type { NextConfig } from "next";

// Big static files (3D model, HDRI, decoders, videos, photos) rarely change: let browsers keep them a
// week and refresh quietly in the background, so repeat visits don't download ~9 MB again.
// If you replace one of these files and need it live at once, give it a new file name.
const LONG_CACHE = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }];

const nextConfig: NextConfig = {
  // AVIF is ~20–30% smaller than WebP; browsers without it still get WebP.
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return ["/models/:path*", "/decoders/:path*", "/videos/:path*", "/images/:path*"].map((source) => ({ source, headers: LONG_CACHE }));
  },
};

export default nextConfig;
