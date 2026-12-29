import { fileURLToPath } from "node:url";

const file = (name) => fileURLToPath(new URL(name, import.meta.url));

/**
 * 「編輯網站」：列出網站上可以改的區塊和學習單，每個區塊的表單照欄位定義自動產生。
 * 定義寫在前台的 src/blocks/，用 scripts/export-cms.mjs 匯出成 blocks.json。
 */
export const sitePlugin = () => ({
	id: "site",
	displayName: "編輯網站",
	version: "1.0.0",
	format: "native",
	entrypoint: file("./plugin.mjs"),
	adminEntry: file("./admin.tsx"),
});
