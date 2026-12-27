import type { Lang } from "@/lib/i18n";
import en from "./en.json";

/**
 * 內容的英文版：en.json 是「中文原文 → 英文」的對照表。
 * 內容照樣只改中文那一份；改了中文以後，對照表找不到原文，英文版會先顯示新的中文，
 * 再到 en.json 補上翻譯就好（軒赫自己寫的答案不翻譯，保留原文）。
 */
const dict = en as Record<string, string>;

export function translate<V>(value: V, lang: Lang): V {
  if (lang === "zh") return value;
  if (typeof value === "string") return (dict[value] ?? value) as V;
  if (Array.isArray(value)) return value.map((v) => translate(v, lang)) as V;
  if (value && typeof value === "object")
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, translate(v, lang)])) as V;
  return value;
}
