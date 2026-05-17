import type { CollectionEntry } from "astro:content";

/**
 * 日付を「2026年5月14日」形式でフォーマット
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

/**
 * 日付をISO 8601形式(構造化データ用)
 */
export function formatDateISO(date: Date): string {
  return date.toISOString();
}

/**
 * パスを正規化(末尾スラッシュを統一)
 */
export function withTrailingSlash(path: string): string {
  if (path.endsWith("/")) return path;
  // クエリやハッシュがあれば末尾スラッシュを付けない
  if (path.includes("?") || path.includes("#")) return path;
  return `${path}/`;
}

/**
 * 絶対URL生成
 */
export function toAbsoluteUrl(path: string, siteUrl: string): string {
  const base = siteUrl.replace(/\/$/, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}

/**
 * 文字列をURLスラッグ化(カテゴリ/タグ用)
 * 日本語タグはエンコードした上で使う
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "");
}

/**
 * 配列を指定サイズずつチャンクに分割(ページネーション用)
 */
export function chunk<T>(arr: T[], size: number): T[][] {
  if (size <= 0) return [arr];
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}

/**
 * 公開済み記事のみを抽出(draftを除外)+ 公開日降順ソート
 * 本番ビルド時のみdraftを除外。dev中はdraftも表示する。
 */
export function filterPublished(
  posts: CollectionEntry<"posts">[],
): CollectionEntry<"posts">[] {
  const isDev = import.meta.env.DEV;
  return posts
    .filter((p) => isDev || !p.data.draft)
    .sort(
      (a, b) =>
        b.data.publishDate.getTime() - a.data.publishDate.getTime(),
    );
}

/**
 * 記事の有効な更新日を取得(updateDateが未指定ならpublishDate)
 */
export function getEffectiveUpdateDate(
  post: CollectionEntry<"posts">,
): Date {
  return post.data.updateDate ?? post.data.publishDate;
}

/**
 * テキストから読了時間を計算(日本語: 400-600字/分)
 * シンプルに 500字/分で算出。最低1分。
 */
export function calculateReadingTime(text: string): number {
  // Markdownの記号を除去してから文字数カウント
  const plain = text
    .replace(/```[\s\S]*?```/g, "") // コードブロック除去
    .replace(/`[^`]*`/g, "") // インラインコード除去
    .replace(/!\[.*?\]\(.*?\)/g, "") // 画像構文除去
    .replace(/\[(.*?)\]\(.*?\)/g, "$1") // リンク構文除去(テキストは残す)
    .replace(/[#>*_~\-]/g, ""); // Markdown記号除去
  const chars = plain.replace(/\s/g, "").length;
  return Math.max(1, Math.ceil(chars / 500));
}

/**
 * URLエンコード済みのカテゴリ/タグスラッグを返す
 * 日本語をそのままURLにすると一部環境で問題が出るためエンコード
 */
export function categoryPath(key: string): string {
  return `/category/${encodeURIComponent(key)}/`;
}

export function tagPath(tag: string): string {
  return `/tag/${encodeURIComponent(tag)}/`;
}

export function postPath(slug: string): string {
  return `/posts/${slug}/`;
}
