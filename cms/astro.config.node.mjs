import node from "@astrojs/node";
import react from "@astrojs/react";
import { defineConfig, sessionDrivers } from "astro/config";
import emdash, { local } from "emdash/astro";
import { google } from "emdash/auth/providers/google";
import { sqlite } from "emdash/db";

import { adminZhTW } from "./i18n/admin-zh-tw.mjs";
import { sitePlugin } from "./plugins/site/index.mjs";
import { worksheetPlugin } from "./plugins/worksheet/index.mjs";

/**
 * 自己的主機用的設定（leehehe.mingchen.dev，見根目錄 deploy/README.md）：Node＋SQLite＋本機資料夾。
 * Cloudflare 版在 astro.config.mjs，兩份的功能要保持一樣。
 * 資料都是相對路徑：伺服器在資料目錄（/data）裡啟動，換版不會動到。
 */
export default defineConfig({
	output: "server",
	adapter: node({ mode: "standalone" }),
	// 登入狀態存在資料目錄，換版以後不用重新登入
	session: { driver: sessionDrivers.fsLite({ base: "./sessions" }) },
	// 文章的語言；沒設定的話後台會標成 English
	i18n: { defaultLocale: "zh-TW", locales: ["zh-TW"] },
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	integrations: [
		react(),
		emdash({
			database: sqlite({ url: "file:./data.db" }),
			storage: local({ directory: "./uploads", baseUrl: "/_emdash/api/media/file" }),
			// 金鑰在環境變數 EMDASH_OAUTH_GOOGLE_*；只有管理員和受邀的人能登入
			authProviders: [google()],
			// 在後台編輯網站的區塊、直接寫學習單
			plugins: [sitePlugin(), worksheetPlugin()],
		}),
	],
	// 補上後台還沒翻成繁體中文的句子
	vite: { plugins: [adminZhTW()] },
	devToolbar: { enabled: false },
});
