import type { CollectionEntry } from "astro:content";
import { PAGINATION } from "./config";

/**
 * 関連記事の抽出(スコアリング)
 *
 * - 同カテゴリ: +3点
 * - 共通タグ1つにつき: +2点
 * - 公開日が30日以内: +1点
 * - 自分自身は除外
 * - スコア降順で上位 PAGINATION.relatedCount 件
 * - スコア同点なら新しい記事優先
 *
 * すべてビルド時に静的計算される。
 */
export function getRelatedPosts(
  current: CollectionEntry<"posts">,
  allPosts: CollectionEntry<"posts">[],
  limit: number = PAGINATION.relatedCount,
): CollectionEntry<"posts">[] {
  const currentTags = new Set(current.data.tags);
  const now = current.data.publishDate.getTime();
  const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

  const scored = allPosts
    .filter((p) => p.slug !== current.slug && !p.data.draft)
    .map((p) => {
      let score = 0;
      if (p.data.category === current.data.category) score += 3;
      const commonTags = p.data.tags.filter((t) => currentTags.has(t));
      score += commonTags.length * 2;
      const diff = Math.abs(now - p.data.publishDate.getTime());
      if (diff <= THIRTY_DAYS) score += 1;
      return { post: p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.post.data.publishDate.getTime() - a.post.data.publishDate.getTime();
    });

  return scored.slice(0, limit).map((x) => x.post);
}

/**
 * 前後の記事を取得(時系列ベース)
 */
export function getAdjacentPosts(
  current: CollectionEntry<"posts">,
  allPosts: CollectionEntry<"posts">[],
): {
  prev: CollectionEntry<"posts"> | null;
  next: CollectionEntry<"posts"> | null;
} {
  // 公開日降順ソート済みを前提とせず、ここで並び替える
  const sorted = [...allPosts]
    .filter((p) => !p.data.draft)
    .sort(
      (a, b) =>
        b.data.publishDate.getTime() - a.data.publishDate.getTime(),
    );
  const idx = sorted.findIndex((p) => p.slug === current.slug);
  if (idx === -1) return { prev: null, next: null };

  // sorted は新しい→古い順なので、「次に新しい記事」は idx - 1、「次に古い記事」は idx + 1
  // 表示としては「前の記事=より古い」「次の記事=より新しい」が自然
  const prev = idx + 1 < sorted.length ? sorted[idx + 1] ?? null : null;
  const next = idx - 1 >= 0 ? sorted[idx - 1] ?? null : null;

  return { prev, next };
}
