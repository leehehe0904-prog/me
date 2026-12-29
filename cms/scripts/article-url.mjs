/**
 * 後台的「即時檢視」要連到前台的文章頁 /articles/?slug=xxx。網址格式寫在 seed/seed.json，
 * 但 seed 只在建立資料庫時套用，所以每次啟動都檢查一次，還沒設定的才補上；在後台改過的不會動。
 *
 * 用法：node scripts/article-url.mjs <data.db>
 */
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const seed = JSON.parse(readFileSync(new URL("../seed/seed.json", import.meta.url), "utf8"));
const db = new DatabaseSync(process.argv[2]);
try {
	const set = db.prepare("UPDATE _emdash_collections SET url_pattern = ? WHERE slug = ? AND url_pattern IS NULL");
	for (const { slug, urlPattern } of seed.collections) {
		if (urlPattern && set.run(urlPattern, slug).changes) console.log(`[article-url] ${slug} → ${urlPattern}`);
	}
} finally {
	db.close();
}
