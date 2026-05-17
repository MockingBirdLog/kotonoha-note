import { defineCollection, z } from "astro:content";
import { CATEGORIES, STYLES } from "../lib/config";

const posts = defineCollection({
  type: "content",
  schema: z.object({
    /** 記事タイトル(60文字以内推奨、SEO的にキーワード前方配置) */
    title: z.string().min(1).max(80),

    /** メタディスクリプション(120-160文字推奨) */
    description: z.string().min(1).max(200),

    /** 公開日 */
    publishDate: z.date(),

    /** 更新日(未指定なら publishDate を流用) */
    updateDate: z.date().optional(),

    /** カテゴリ(config.tsで定義されたキーのいずれか) */
    category: z.enum(
      Object.keys(CATEGORIES) as [keyof typeof CATEGORIES, ...Array<keyof typeof CATEGORIES>],
    ),

    /** スタイル(コトノハノート固有 - 必ず指定する)
     *  - "kotonoha": 考トノハ系(エッセイ・思想)
     *  - "research": ちょっと調べごと系(解説・事実)
     */
    style: z.enum(
      Object.keys(STYLES) as [keyof typeof STYLES, ...Array<keyof typeof STYLES>],
    ),

    /** タグ(自由記述、複数可) */
    tags: z.array(z.string()).default([]),

    /** サムネイル画像のパス(public/からの相対パス、または絶対URL) */
    thumbnail: z.string().optional(),

    /** サムネイルの代替テキスト(alt属性) */
    thumbnailAlt: z.string().optional(),

    /** 著者名(未指定なら config.ts の AUTHOR.name) */
    author: z.string().optional(),

    /** 下書き(true なら本番ビルド時に除外) */
    draft: z.boolean().default(false),

    /** 注目記事フラグ(ホームの人気記事ランキングに反映) */
    featured: z.boolean().default(false),

    /** noindex指定(検索エンジンに載せたくない記事のみtrue) */
    noindex: z.boolean().default(false),
  }),
});

export const collections = { posts };
