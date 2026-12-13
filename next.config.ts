import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Content layers are read from /content at build time by server components.
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
};

export default nextConfig;
