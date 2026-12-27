import { withBase } from "./base";

/**
 * 中／英文介面。
 * 中文在原本的網址（/works/slime/），英文在 /en 底下（/en/works/slime/），兩邊共用同一份版面。
 * 版面裡的短句直接寫成 t("中文", "English")；長的內容放在 src/content/ 的 *.en.ts。
 */
export type Lang = "zh" | "en";

export type T = <A, B>(zh: A, en: B) => A | B;
export const translator =
  (lang: Lang): T =>
  (zh, en) =>
    lang === "en" ? en : zh;

/** 站內連結加上語言前綴 */
export const localize = (lang: Lang, path: string) => (lang === "en" && path.startsWith("/") ? `/en${path}` : path);

export const langOf = (pathname: string): Lang => (/^\/en(\/|$)/.test(pathname) ? "en" : "zh");

/** 同一頁的另一個語言 */
export const switchPath = (pathname: string) =>
  langOf(pathname) === "en" ? pathname.replace(/^\/en/, "") || "/" : `/en${pathname}`;

/** 每一頁的中英文網址，讓搜尋引擎知道它們是同一頁 */
export const alternates = (lang: Lang, path: string) => ({
  canonical: withBase(localize(lang, path)),
  languages: { "zh-Hant-TW": withBase(path), en: withBase(`/en${path}`) },
});
