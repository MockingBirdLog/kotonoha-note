import type { CollectionEntry } from "astro:content";
import { PAGINATION } from "./config";

/**
 * 人気記事ランキング
 *
 * 初期実装: featured フラグが true の記事を優先、その後は新しい順。
 * アクセスが集まったら、GA4 Reporting API などからビルド時に取得して
 * `src/data/popular.json` に書き出し、このロジックを差し替える。
 */
export function getPopularPosts(
  allPosts: CollectionEntry<"posts">[],
  limit: number = PAGINATION.homePopularCount,
): CollectionEntry<"posts">[] {
  const published = allPosts.filter((p) => !p.data.draft);

  // 1. featured: true を優先
  const featured = published
    .filter((p) => p.data.featured)
    .sort(
      (a, b) =>
        b.data.publishDate.getTime() - a.data.publishDate.getTime(),
    );

  // 2. 残りを公開日降順で
  const rest = published
    .filter((p) => !p.data.featured)
    .sort(
      (a, b) =>
        b.data.publishDate.getTime() - a.data.publishDate.getTime(),
    );

  return [...featured, ...rest].slice(0, limit);
}
