// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";

// サイトURL: 本番デプロイ前に .env または直接ここで書き換えてください
const SITE_URL = process.env.SITE_URL || "https://example.com";

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  trailingSlash: "always",
  build: {
    format: "directory",
  },
  integrations: [
    mdx(),
    sitemap({
      // /search ページなど検索系は除外、Adsense 関連ファイルも除外
      filter: (page) =>
        !page.includes("/search/") &&
        !page.endsWith("/404/"),
      changefreq: "weekly",
      priority: 0.7,
      lastmod: new Date(),
    }),
  ],
  vite: {
    plugins: [/** @type {any} */ (tailwindcss())],
  },
  markdown: {
    shikiConfig: {
      // 目に優しいテーマ。ライト/ダークそれぞれに最適化されたもの
      themes: {
        light: "github-light",
        dark: "github-dark-dimmed",
      },
      wrap: true,
    },
  },
  prefetch: {
    prefetchAll: false,
    defaultStrategy: "hover",
  },
});
