import { fileURLToPath } from "node:url";

const file = (name) => fileURLToPath(new URL(name, import.meta.url));

/**
 * 學習單的作答畫面：把後台「學習單」的答案欄位（json）換成真正的題目，學生可以直接作答。
 * 題目來自前台的 src/content/reflect.ts，用 scripts/export-sheets.mjs 匯出成 sheets.json。
 */
export const worksheetPlugin = () => ({
	id: "worksheet",
	displayName: "學習單作答",
	version: "1.0.0",
	format: "native",
	entrypoint: file("./plugin.mjs"),
	adminEntry: file("./admin.tsx"),
});
