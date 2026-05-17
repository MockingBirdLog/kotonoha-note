/**
 * Cookie同意管理(Google Consent Mode v2 対応)
 *
 * 同意カテゴリ:
 * - necessary: 必須(ダークモード設定、同意状態の記録)。常に有効。
 * - analytics: Google Analytics
 * - ads: Google AdSense
 *
 * 同意状態は localStorage["cookie-consent"] にJSONで保存:
 * { analytics: boolean, ads: boolean, version: 1, decidedAt: ISOstring }
 *
 * バナー再表示はカスタムイベント "open-cookie-banner" で発火。
 * フッターのCookie設定ボタンから呼び出せる。
 */

export type ConsentState = {
  analytics: boolean;
  ads: boolean;
  version: 1;
  decidedAt: string;
};

const STORAGE_KEY = "cookie-consent";
const CURRENT_VERSION = 1;

export function getStoredConsent(): ConsentState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConsentState;
    // バージョンが古ければ無効化(同意の再取得)
    if (parsed.version !== CURRENT_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean, ads: boolean): ConsentState {
  const state: ConsentState = {
    analytics,
    ads,
    version: CURRENT_VERSION,
    decidedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 失敗してもアプリは動かす
  }
  applyConsent(state);
  return state;
}

/**
 * Google Consent Mode v2 に同意状態を反映
 * gtag が読み込まれていなくても dataLayer に積んでおけば後で反映される
 */
export function applyConsent(state: ConsentState): void {
  // dataLayer を必ず初期化
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any;
  w.dataLayer = w.dataLayer || [];
  // gtag が無くても dataLayer 直push でも Consent Mode は機能する
  function gtag(...args: unknown[]): void {
    w.dataLayer.push(args);
  }
  w.gtag = w.gtag || gtag;

  w.gtag("consent", "update", {
    ad_storage: state.ads ? "granted" : "denied",
    ad_user_data: state.ads ? "granted" : "denied",
    ad_personalization: state.ads ? "granted" : "denied",
    analytics_storage: state.analytics ? "granted" : "denied",
    // 必須(機能)はデフォルト granted のままなので明示しない
  });
}

/**
 * 初回ロード時に default を denied で叩いておく(必須)
 * Consent Mode v2 では、これを **gtag.js の読み込み前** に実行する必要がある。
 * BaseLayout の<head>でinline scriptとして実行する。
 */
export function setConsentDefaults(): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any;
  w.dataLayer = w.dataLayer || [];
  function gtag(...args: unknown[]): void {
    w.dataLayer.push(args);
  }
  w.gtag = w.gtag || gtag;
  w.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    wait_for_update: 500,
  });
}
