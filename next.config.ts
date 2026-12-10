import type { NextConfig } from "next";

/** Product images and hero images (poster, logo) uploaded through the CMS are served from Supabase Storage. */
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Dev-only badge: keep it clear of the admin sidebar's Sign out button.
  devIndicators: { position: "bottom-right" },
  partialPrefetching: true,
  images: {
    remotePatterns: supabaseHost
      ? [
          { protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/product-images/**" },
          { protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/hero-assets/**" },
        ]
      : [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
