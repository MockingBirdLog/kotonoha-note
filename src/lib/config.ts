/**
 * サイト全体の設定を一元管理する。
 * サイト名・運営者・SNS・カテゴリなどはすべてここから読み出す。
 * URLやID系の機密情報は環境変数(.env)で管理する。
 */

export const SITE = {
  /** サイト名(ヘッダーロゴ、OGP、メタタグで使用) */
  name: "コトノハノート",

  /** サイトの英字表記(URLやファイル名、ARIA等で使用) */
  nameEn: "Kotonoha Note",

  /** キャッチコピー(ホームのヒーロー、metaタグで使用) */
  tagline: "日常で考えたことを、ちょっと書きとめる雑記ノート",

  /** サイトの説明(検索結果やOGPで使用、120-160文字) */
  description:
    "日常で立ち止まったこと、ふと考えたこと、調べてみたことを、自分の言葉で書きとめる雑記ブログです。社会人のスキマ時間にも、学生の調べ学習にも、ちょっと開いてみてもらえる場所を目指しています。",

  /** デフォルトの言語 */
  lang: "ja",

  /** デフォルトのロケール(OGP用) */
  locale: "ja_JP",

  /** 本番のサイトURL(末尾スラッシュなし)。astro.config.mjs と一致させる */
  url: import.meta.env.SITE_URL || "https://example.com",
} as const;

export const AUTHOR = {
  /** 運営者の表示名(ハンドルネーム) */
  name: "コトノハ",

  /** 運営者の自己紹介(About、構造化データで使用)
   *  推奨: 口語混じり敬体・属性は適度にぼかす・3〜4文 */
  bio: "雑記ブログ「コトノハノート」を運営しています。日常のなかで「あれ、これなんだろう?」と引っかかったことを、ちょっと調べたり、考えたりして書きとめています。気軽に読んでもらえたら嬉しいです。",

  /** プロフィール画像のパス(public/ からの相対パス) */
  avatar: "/images/avatar.svg",

  /** SNSアカウント(空文字列なら非表示) */
  social: {
    x: "", // 例: "@kotonoha_note"
    github: "",
    note: "",
    bluesky: "",
  },
} as const;

/**
 * サイトのカテゴリ定義。
 * 記事のfrontmatter `category` はこのキーのいずれかを指定する。
 * label は表示用、description はカテゴリページ用。
 *
 * 設計方針(調査結果に基づく):
 *  - 「考察(社会人向け回遊)」「調べてみた(学生向け検索流入)」の2軸 + 軽い日常メモ
 *  - 暮らし/テック/読みもの/考えごと の4つはそのまま雑記ブログとして自然に成立
 */
export const CATEGORIES = {
  life: {
    label: "暮らし",
    description: "日々の生活で立ち止まったこと、試してみたこと。",
  },
  tech: {
    label: "テック",
    description: "ガジェット、ウェブ、ソフトウェアまわりの試行錯誤メモ。",
  },
  read: {
    label: "読みもの",
    description: "読んだ本、観た映画、聴いた音楽のちょっとした記録。",
  },
  thought: {
    label: "考えごと",
    description: "日常でふと考えたこと、調べてみたこと、まとまらない問い。",
  },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;

/**
 * 記事スタイル定義(コトノハノート固有の概念)。
 * カテゴリ(ジャンル)とは別軸で、「どんな型で書かれた記事か」を表す。
 *
 * - kotonoha(考トノハ): 日常の引っかかりから出発して、思想・観察へ広げるエッセイ。
 *   読後感「世界の見え方がちょっと変わる」。文末は柔らかく余韻を残す。
 *
 * - research(ちょっと調べごと): 素朴な疑問に、調べた事実で答える解説記事。
 *   読後感「知らなかったことを知れた」。きっぱり閉じる、まとめあり。
 *
 * 記事 frontmatter の `style` で必ずどちらかを指定する。
 */
export const STYLES = {
  kotonoha: {
    label: "考トノハ",
    description: "日常の引っかかりから、考えごとを広げていく記事。",
    /** バッジの色テーマ(global.css のセマンティックトークンと対応) */
    color: "kotonoha",
  },
  research: {
    label: "ちょっと調べごと",
    description: "素朴な疑問に、調べた事実で答える記事。",
    color: "research",
  },
} as const;

export type StyleKey = keyof typeof STYLES;

/**
 * グローバルナビゲーション。
 * Header と Footer の主要リンクで使用。
 */
export const MAIN_NAV = [
  { href: "/", label: "ホーム" },
  { href: "/style/kotonoha/", label: "考トノハ" },
  { href: "/style/research/", label: "ちょっと調べごと" },
  { href: "/archives/", label: "アーカイブ" },
  { href: "/about/", label: "このブログについて" },
] as const;

/**
 * フッターの「サイト情報」リンク(必須ページ群)
 */
export const FOOTER_LEGAL_NAV = [
  { href: "/about/", label: "運営者情報" },
  { href: "/privacy/", label: "プライバシーポリシー" },
  { href: "/disclaimer/", label: "免責事項" },
  { href: "/external-transmission/", label: "外部送信について" },
  { href: "/contact/", label: "お問い合わせ" },
] as const;

/**
 * ページネーション設定
 */
export const PAGINATION = {
  /** 一覧ページの1ページあたりの記事数 */
  pageSize: 12,

  /** ホームの最新記事セクションに表示する数 */
  homeLatestCount: 9,

  /** ホームの人気記事(初期実装はpinned/featuredで疑似ランキング) */
  homePopularCount: 5,

  /** 関連記事の表示数 */
  relatedCount: 6,
} as const;

/**
 * Adsense・GA関連の環境変数(クライアント側で使用するもの)。
 * 未設定の場合、対応する機能は自動的に無効化される。
 */
export const PUBLIC_ENV = {
  adsenseClientId: import.meta.env.PUBLIC_ADSENSE_CLIENT_ID || "",
  gaMeasurementId: import.meta.env.PUBLIC_GA_MEASUREMENT_ID || "",
  googleSiteVerification:
    import.meta.env.PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  turnstileSiteKey: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY || "",
} as const;
