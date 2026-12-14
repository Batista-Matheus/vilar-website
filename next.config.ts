import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  ...(process.env.NEXT_PUBLIC_SHOWCASE === "1"
    ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
    : {}),
  experimental: { cpus: 3 },
};
export default nextConfig;
