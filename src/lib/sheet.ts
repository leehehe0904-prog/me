import type { Answers, Reflect } from "@/content/reflect";

/**
 * 一張學習單填好的內容。三個地方用同一種格式：
 * 後台的「學習單」（cms/plugins/worksheet）、後台給前台讀的 /api/student.json、
 * 以前直接在網頁上寫、留在瀏覽器裡的（localStorage，現在只讀不寫）。
 */
export type Saved = {
  name?: string;
  date?: string;
  /** 寫字的答案：題目 id（小卡是「題目 id.欄位 id」） */
  a?: Record<string, string>;
  /** 排順序、連連看、選一選：題目 id → 第幾列 → 選了什麼（-1＝沒選） */
  m?: Record<string, Record<string, number>>;
  /** 自我檢核：第幾句 → 選了第幾個程度 */
  c?: Record<string, number>;
  /** 最後儲存的時間 */
  at?: number;
};

export const LETTERS = "ABCDEFGH";

/** 後台認學習單用的代號：zombie、slime、c.1…（題目換版時，storageKey 的 v 會變，代號不變） */
export const sheetId = (sheet: Pick<Reflect, "storageKey">) => sheet.storageKey.replace(/^reflect\.|\.v\d+$/g, "");

/** 內容裡寫好的答案，換成和後台一樣的格式 */
export function fromAnswers(sheet: Reflect, ans: Answers): Saved {
  const m: NonNullable<Saved["m"]> = {};
  for (const it of sheet.parts.flatMap((p) => p.items ?? [])) {
    const got = ans.picks[it.id];
    if (!got || it.kind === "text" || it.kind === "card") continue;
    const at = (v: number | string) =>
      it.kind === "order" ? Number(v) : it.kind === "match" ? LETTERS.indexOf(String(v)) : it.options.indexOf(String(v));
    m[it.id] = Object.fromEntries(got.map((v, i) => [i, at(v)]));
  }
  const c = Object.fromEntries(ans.checks.map((l, i) => [i, sheet.levels.indexOf(l)]));
  return { name: ans.name, date: ans.date, a: ans.text, m, c };
}
