# モッキンバード

個人運営の雑記ブログ。**Astro 5 + Tailwind CSS v4 + TypeScript(strict)** で構築、**Cloudflare Pages** でホスティング、**Google AdSense** でマネタイズします。

- Adsense審査通過に必要な5ページ(About / Contact / Privacy / Disclaimer / 外部送信について)を実装済み
- 改正電気通信事業法対応のCookie同意バナー(Consent Mode v2連携)
- 全ページ構造化データ + パンくず
- WCAG 2.2 Level AA準拠、Core Web Vitals最適化
- Pagefindによる全文検索
- ダークモード(OS追従 + 手動切替)

## 目次

- [クイックスタート](#クイックスタート)
- [プロジェクト構造](#プロジェクト構造)
- [記事の書き方](#記事の書き方)
- [サイト設定のカスタマイズ](#サイト設定のカスタマイズ)
- [デプロイ手順(Cloudflare Pages)](#デプロイ手順cloudflare-pages)
- [Google AdSense 申請手順](#google-adsense-申請手順)
- [Google Analytics 4 の設定](#google-analytics-4-の設定)
- [お問い合わせフォームの有効化](#お問い合わせフォームの有効化)
- [パフォーマンス & アクセシビリティ](#パフォーマンス--アクセシビリティ)

---

## クイックスタート

### 必要環境

- Node.js 20以上
- pnpm 9以上(`npm install -g pnpm`)

### セットアップ

```bash
# 1. 依存関係をインストール
pnpm install

# 2. 環境変数ファイルを作成(初期は空でOK、Adsense承認前)
cp .env.example .env

# 3. 開発サーバ起動
pnpm dev
# → http://localhost:4321 を開く

# 4. 本番ビルド(検索インデックスも生成される)
pnpm build

# 5. ビルド成果物をローカル確認
pnpm preview
```

### コマンド一覧

| コマンド | 内容 |
|---|---|
| `pnpm dev` | 開発サーバ(HMR付き) |
| `pnpm build` | 本番ビルド + Pagefindインデックス生成 |
| `pnpm preview` | ビルド成果物をローカルで確認 |
| `pnpm check` | TypeScript型チェック |
| `pnpm format` | Prettierでフォーマット |

---

## プロジェクト構造

```
mockingbird/
├── src/
│   ├── components/
│   │   ├── layout/         # Header / Footer
│   │   ├── article/        # ArticleCard / Breadcrumb / ArticleMeta / TOC / Share / Related / AdjacentNav / Pagination
│   │   ├── ads/            # AdsenseScript / AdSlot / GAScript
│   │   ├── seo/            # SEO / StructuredData
│   │   └── consent/        # CookieBanner
│   ├── layouts/
│   │   ├── BaseLayout.astro    # 全ページの最上位
│   │   ├── PageLayout.astro    # About/Privacy等の固定ページ用
│   │   └── ArticleLayout.astro # 記事ページ用
│   ├── pages/              # ファイルベースルーティング
│   │   ├── index.astro     # ホーム
│   │   ├── posts/[slug].astro
│   │   ├── category/[slug].astro + page/[page].astro
│   │   ├── tag/[slug].astro
│   │   ├── archives.astro
│   │   ├── search.astro
│   │   ├── about / contact / privacy / disclaimer / external-transmission
│   │   ├── 404.astro
│   │   └── rss.xml.ts
│   ├── content/posts/      # 記事Markdownファイル
│   ├── lib/                # config / utils / consent / reading-time / related-posts / popular-posts
│   └── styles/global.css   # Tailwind v4 + デザイントークン
├── functions/
│   └── api/contact.ts      # Cloudflare Pages Functions(Contactフォーム送信API)
├── public/
│   ├── robots.txt
│   ├── ads.txt             # Adsense承認後にIDを記入
│   ├── _headers            # Cloudflareセキュリティヘッダ
│   ├── icon.svg
│   ├── manifest.webmanifest
│   └── images/avatar.svg
├── astro.config.mjs
├── tsconfig.json
└── package.json
```

---

## 記事の書き方

### 1. ファイルを置く

`src/content/posts/` に **Markdown ファイル**を新規作成します。ファイル名がURLスラッグになります(例: `coffee-experiment.md` → `/posts/coffee-experiment/`)。

### 2. Frontmatter を書く

```markdown
---
title: "記事タイトル(60文字以内推奨)"
description: "メタディスクリプション(120-160文字推奨)"
publishDate: 2026-05-14
updateDate: 2026-05-20         # オプション(更新があれば)
category: "life"               # life / tech / read / thought のいずれか
tags: ["タグ1", "タグ2"]
thumbnail: "/images/posts/sample.webp"   # オプション
thumbnailAlt: "サムネイル画像の説明"
draft: false                   # true なら本番ビルドから除外
featured: false                # true ならホームの人気記事ランキング上位に
noindex: false                 # 検索エンジンに載せたくない記事のみ true
---

ここから本文を Markdown で書く。

## 見出しh2

本文…

### 見出しh3

本文…
```

### 3. ローカルで確認

```bash
pnpm dev
# http://localhost:4321 を開いて、ホームから記事へアクセスして見た目を確認
```

### カテゴリの変更・追加

カテゴリは `src/lib/config.ts` の `CATEGORIES` で管理しています。追加/変更したい場合は、ここを編集してから記事の `category` を合わせてください。

### 画像の置き場所

- 記事固有のサムネイル等: `public/images/posts/` 配下に置く
- パスは `/images/posts/foo.webp` のように **`public/` を含めずに** 書く
- 推奨フォーマット: WebP または AVIF(JPGより50%程度軽い)

---

## サイト設定のカスタマイズ

サイト名・運営者名・SNS・カテゴリ・ナビゲーションなどは、すべて **`src/lib/config.ts`** に集約されています。ここを書き換えれば、サイト全体に反映されます。

```typescript
export const SITE = {
  name: "モッキンバード",
  nameEn: "Mockingbird",
  tagline: "気の向くままに、書きとめる",
  description: "...",
  url: import.meta.env.SITE_URL || "https://example.com",
  // ...
};

export const AUTHOR = {
  name: "MockingBird",
  bio: "...",
  social: {
    x: "",        // 設定すると構造化データに反映
    github: "",
    note: "",
    bluesky: "",
  },
};
```

---

## デプロイ手順(Cloudflare Pages)

### 1. GitHubリポジトリを作成

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/<あなたのユーザー名>/mockingbird.git
git push -u origin main
```

### 2. Cloudflare Pages と連携

1. [Cloudflareダッシュボード](https://dash.cloudflare.com/) → Workers & Pages → Pages → 「Create application」 → 「Connect to Git」
2. GitHubでリポジトリを選択
3. ビルド設定:
   - **Framework preset**: Astro
   - **Build command**: `pnpm build`
   - **Build output directory**: `dist`
   - **Root directory**: (空)
   - **Node.js version**: `20`(環境変数 `NODE_VERSION=20` でも可)
4. 「Save and Deploy」

### 3. 環境変数を設定

Cloudflare Pagesダッシュボード → プロジェクト → Settings → Environment variables で以下を設定:

| Key | Value(例) | 必須/任意 | スコープ |
|---|---|---|---|
| `SITE_URL` | `https://example.com` | 必須 | Production |
| `PUBLIC_ADSENSE_CLIENT_ID` | `ca-pub-1234567890` | 任意(Adsense承認後) | Production |
| `PUBLIC_GA_MEASUREMENT_ID` | `G-XXXXXXXXXX` | 任意 | Production |
| `PUBLIC_GOOGLE_SITE_VERIFICATION` | `xxxx` | 任意 | Production |
| `PUBLIC_TURNSTILE_SITE_KEY` | `0x4xx...` | Contactフォーム有効化時 | Production |
| `TURNSTILE_SECRET_KEY` | `0x4xx...` | Contactフォーム有効化時 | Production |
| `RESEND_API_KEY` | `re_xxx` | Contactフォーム有効化時 | Production |
| `CONTACT_TO_EMAIL` | `you@example.com` | Contactフォーム有効化時 | Production |
| `CONTACT_FROM_EMAIL` | `noreply@example.com` | Contactフォーム有効化時 | Production |

### 4. カスタムドメインを設定

1. プロジェクト → Custom domains → Set up a custom domain
2. ドメイン名を入力(例: `example.com`)
3. DNSレコードの指示に従う(Cloudflareでドメイン管理していれば自動)

### 5. デプロイ確認

- `https://<カスタムドメイン>/` でサイトが表示されることを確認
- `https://<カスタムドメイン>/sitemap-index.xml` でサイトマップが生成されていることを確認
- `https://<カスタムドメイン>/rss.xml` でRSSが生成されていることを確認

---

## Google AdSense 申請手順

### 1. 申請前のチェックリスト

Adsense審査で重要なポイント。**すべて実装済み**:

- [x] About(運営者情報)
- [x] Contact(お問い合わせ)
- [x] Privacy(プライバシーポリシー)
- [x] Disclaimer(免責事項)
- [x] 外部送信について(改正電気通信事業法)
- [x] Cookie同意バナー
- [x] 独自ドメイン(無料サブドメイン不可)
- [x] HTTPS対応
- [x] パンくずリスト
- [x] 構造化データ

加えて、**自分で用意するもの**:

- 独自性のあるオリジナル記事を **最低15〜20本**(1500字以上/本を目安)
- 各記事に画像があるとなお良い
- 一定期間(数週間〜1ヶ月)継続して更新していること
- アクセスがゼロでも申請可能(Search Console登録は推奨)

### 2. AdSense に申請

1. [Google AdSense](https://www.google.com/adsense/) にアクセス
2. 「お申し込み」→ サイトURLとメールアドレスを入力
3. **サイトをAdSenseに接続**:
   - AdSenseの画面に表示される `<script>` タグを取得
   - **Cloudflare Pagesの環境変数 `PUBLIC_ADSENSE_CLIENT_ID`** に `ca-pub-XXXXXXXXXXXXXXXX` 部分を設定
   - 再デプロイすると、`AdsenseScript.astro` が自動で `<head>` にスクリプトを挿入(Cookie同意取得後のみ)
4. **ads.txt** を編集:
   - `public/ads.txt` を開き、コメントを外して自分のパブリッシャーIDに置換:
     ```
     google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
     ```
   - 再デプロイ → `https://example.com/ads.txt` でアクセスできることを確認
5. AdSenseの管理画面で「審査をリクエスト」

### 3. 審査中・承認後

- 審査は数日〜数週間
- 承認されたら、AdSenseで広告ユニットを作成し、スロットID(10桁の数字)を取得
- 記事中に手動配置したい場合:`src/layouts/ArticleLayout.astro` の `<AdSlot slot="0000000001" />` のスロットIDを実IDに置き換え

### 4. 自動広告 vs 手動広告

このサイトは **両対応** しています:

- **自動広告**: `PUBLIC_ADSENSE_CLIENT_ID` を設定するだけで、Googleが自動で最適な位置に広告を挿入
- **手動配置**: `<AdSlot slot="..." />` を任意の場所に配置(記事中盤・記事下に標準配置済み)

初期は自動広告だけONにして、収益が安定してから手動配置の最適化に進むのがおすすめ。

---

## Google Analytics 4 の設定

1. [Google Analytics](https://analytics.google.com/) で GA4 プロパティを作成
2. 測定ID(`G-XXXXXXXXXX`)を取得
3. Cloudflare Pages の環境変数 `PUBLIC_GA_MEASUREMENT_ID` に設定
4. 再デプロイ
5. **Cookie同意バナーで「アクセス解析」を許可したユーザーのみ** に対して計測が行われます(Consent Mode v2 対応)

---

## お問い合わせフォームの有効化

初期状態ではメールアドレス表記版にフォールバック。フォーム版に切り替えるには:

### 1. Resend でAPIキー取得

1. [Resend](https://resend.com/) に登録(無料プランで月3,000通)
2. 自分のドメインを登録 → DNS設定(SPF/DKIM/DMARC)
3. APIキーを発行

### 2. Cloudflare Turnstile を設定

1. [Cloudflare ダッシュボード](https://dash.cloudflare.com/) → Turnstile → Add site
2. ドメインを登録 → サイトキー(Site Key)とシークレットキー(Secret Key)を取得

### 3. 環境変数を設定

Cloudflare Pages の Environment variables に:

| Key | Value |
|---|---|
| `RESEND_API_KEY` | Resendで取得したAPIキー |
| `CONTACT_TO_EMAIL` | 通知先(自分のメアド) |
| `CONTACT_FROM_EMAIL` | 通知の差出人(`noreply@example.com` など) |
| `PUBLIC_TURNSTILE_SITE_KEY` | Turnstile Site Key |
| `TURNSTILE_SECRET_KEY` | Turnstile Secret Key |

### 4. 再デプロイ

→ `/contact/` がフォーム版に自動切替

---

## パフォーマンス & アクセシビリティ

このサイトは以下の基準で設計されています:

### Core Web Vitals

- **LCP**: ヒーロー画像なし設計、サムネイルは `loading="lazy"` + `fetchpriority="high"`(記事ページ)、aspect-ratio明示でCLS対策
- **INP**: スクリプトは可能な限り遅延読み込み、ハンバーガー/トグル系は軽量なvanilla JS
- **CLS**: 広告枠は最小高さ(280px)を確保、画像は width/height 明示

### Lighthouse 目標スコア

- Performance: 95+
- Accessibility: 100
- Best Practices: 100
- SEO: 100

### WCAG 2.2 Level AA 準拠

- セマンティックHTML(header / nav / main / article / footer)
- スキップリンク
- 全インタラクティブ要素にフォーカスリング(:focus-visible)
- カラーコントラスト 4.5:1 以上(本文)/ 3:1 以上(UI)
- aria-label / aria-current / aria-expanded / aria-live
- prefers-reduced-motion 対応
- タッチターゲット最小44×44px

### デザインシステム

- **目に優しい配色**: 純白・純黒を一切使わず、わずかに暖色のオフホワイトとチャコール(`oklch` 色空間)
- **本文**: 18px / line-height 1.85(日本語長文の可読性最優先)
- **アクセント**: 落ち着いた青緑(ティール)
- **ダークモード**: OS設定追従 + 手動切替(ヘッダー右上)

---

## トラブルシューティング

### `pnpm dev` で TypeScript エラーが出る

`pnpm check` を実行して詳細を確認。`as const` の型絞り込みが厳しい箇所が多いので、必要なら `as Record<string, string>` などでキャスト。

### Pagefind が動かない

`pnpm dev`(開発モード)では動作しません。`pnpm build && pnpm preview` で本番ビルドを確認してください。

### 広告が表示されない

1. `.env` または Cloudflare Pages 環境変数で `PUBLIC_ADSENSE_CLIENT_ID` が設定されているか確認
2. Cookie同意バナーで「広告配信」を許可しているか確認
3. AdSenseの審査が承認されているか確認
4. ブラウザの広告ブロッカーを無効化して確認

### Contactフォームでメールが届かない

1. Resendのダッシュボードで送信履歴を確認
2. ResendでFromアドレスのドメインが認証済みか確認(SPF/DKIM)
3. Cloudflare Functions のログを確認(`wrangler tail` または ダッシュボード)

---

## ライセンス

サイトコードは私的利用のもの。記事本文の著作権は運営者(MockingBird)に帰属します。
