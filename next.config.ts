import type { NextConfig } from "next";

// GitHub Pages는 https://<user>.github.io/<repo>/ 아래에서 서비스되므로 basePath가 필요하다.
// 로컬 개발(npm run dev)에서는 basePath 없이 실행된다.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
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
