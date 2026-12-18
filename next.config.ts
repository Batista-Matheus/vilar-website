import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  ...(process.env.NEXT_PUBLIC_SHOWCASE === "1"
    ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
    : {
        async redirects() {
          return [
            { source: "/compare", destination: "/security", permanent: true },
            { source: "/fr/compare", destination: "/fr/security", permanent: true },
            { source: "/openlobby", destination: "/vilar-access", permanent: true },
            { source: "/fr/openlobby", destination: "/fr/vilar-access", permanent: true },
            { source: "/pricing/products", destination: "/pricing", permanent: true },
            { source: "/fr/pricing/products", destination: "/fr/pricing", permanent: true },
          ];
        },
      }),
  experimental: { cpus: 3 },
};
export default nextConfig;
