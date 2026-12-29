import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";
import { google } from "emdash/auth/providers/google";

import { adminZhTW } from "./i18n/admin-zh-tw.mjs";
import { sitePlugin } from "./plugins/site/index.mjs";
import { worksheetPlugin } from "./plugins/worksheet/index.mjs";

export default defineConfig({
	output: "server",
	adapter: cloudflare(),
	// 文章的語言；沒設定的話後台會標成 English
	i18n: { defaultLocale: "zh-TW", locales: ["zh-TW"] },
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			// 後台用 Google 帳號登入；金鑰放在環境變數（見 README.md）
			authProviders: [google()],
			// 在後台編輯網站的區塊、直接寫學習單
			plugins: [sitePlugin(), worksheetPlugin()],
		}),
	],
	// 補上後台還沒翻成繁體中文的句子
	vite: { plugins: [adminZhTW()] },
	devToolbar: { enabled: false },
});
