import type { Lang } from "@/lib/i18n";

/**
 * 網站的一個「區塊」：欄位、原本的內容、放在哪一頁，都寫在同一個 *.block.ts。
 * 後台「編輯網站」的表單由 fields 自動產生（scripts/export-cms.mjs 匯出成 JSON），
 * 前台的元件用 useBlock() 拿內容。新增區塊的步驟見根目錄 README。
 */
export type Block<C> = {
  /** 代號。發佈過以後不要改，後台是用它對回區塊的 */
  id: string;
  /** 後台顯示的名稱與分組 */
  title: string;
  group: string;
  /** 在網站上的位置，後台的「看網站」和「即時檢視」會連到這裡 */
  path: string;
  fields: Fields<C>;
  /** 還沒在後台發佈時顯示的內容 */
  content: (lang: Lang) => C;
};

/** 網站裡原本的圖片（src/assets/shots/ 的檔名），或在後台上傳的圖片 */
export type Picture = { asset: string } | { url: string; width?: number; height?: number };

type Base = {
  label: string;
  hint?: string;
  /** 可以留白。沒有標的欄位，留白時會顯示原本的內容 */
  optional?: boolean;
};
type TextField = Base & ({ kind: "line" | "text" | "link" } | { kind: "choice"; options: Record<string, string> });
/** 一行一項 */
type LinesField = Base & { kind: "lines" };
type PictureField = Base & { kind: "picture" };
/** 可以新增、刪除、換順序的清單。item 是一項的名稱，例如「作品」 */
type ListField<I> = Base & { kind: "list"; item: string; fields: Fields<I> };

type FieldFor<V> = [V] extends [string]
  ? TextField
  : [V] extends [string[]]
    ? LinesField
    : [V] extends [(infer I)[]]
      ? ListField<I>
      : [V] extends [Picture | null]
        ? PictureField
        : never;
/** 每個內容都要有對應的欄位，型別不對或漏寫時 tsc 會報錯 */
export type Fields<C> = { [K in keyof C]: FieldFor<C[K]> };

export const defineBlock = <C>(block: Block<C>) => block;
