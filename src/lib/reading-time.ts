/**
 * 読了時間計算
 *
 * 日本語の平均読書速度: 400〜600 文字/分(成人)
 * ここでは 500 文字/分 を採用。最低1分。
 */
export function getReadingTime(content: string): number {
  // Markdown記号・HTMLタグ・空白を除いてから文字数カウント
  const plain = content
    .replace(/<[^>]+>/g, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`]*`/g, "")
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[(.*?)\]\(.*?\)/g, "$1")
    .replace(/[#>*_~\-=]+/g, "")
    .replace(/\s+/g, "");
  const chars = plain.length;
  return Math.max(1, Math.ceil(chars / 500));
}

export function formatReadingTime(minutes: number): string {
  return `${minutes}分で読めます`;
}
