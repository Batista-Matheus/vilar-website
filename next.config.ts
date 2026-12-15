import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  ...(process.env.NEXT_PUBLIC_SHOWCASE === "1"
    ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
    : {
        async redirects() {
          return [
            { source: "/openlobby", destination: "/vilar-access", permanent: true },
            { source: "/fr/openlobby", destination: "/fr/vilar-access", permanent: true },
          ];
        },
      }),
  experimental: { cpus: 3 },
};
export default nextConfig;
