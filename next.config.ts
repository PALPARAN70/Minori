import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  // kuromoji reads its dictionary from disk, so keep it out of the bundle and ship the files with the route.
  serverExternalPackages: ["kuromoji"],
  outputFileTracingIncludes: { "/api/analyze": ["./node_modules/kuromoji/dict/**/*"] },
  // For Docker / self-hosting, uncomment: output: "standalone",
};

export default config;
