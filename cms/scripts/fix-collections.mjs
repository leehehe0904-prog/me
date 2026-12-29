/**
 * seed/seed.json 只在建立資料庫時套用，已經建好的資料庫在每次啟動時補上後來的調整：
 *   1. 「即時檢視」連到前台的網址：還沒設定的才補上，在後台改過的不會動。
 *   2. 「自我介紹」併進「編輯網站」了：完全沒有內容時從側欄隱藏，資料表留著；有內容就不動。
 *
 * 用法：node scripts/fix-collections.mjs <data.db>
 */
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const seed = JSON.parse(readFileSync(new URL("../seed/seed.json", import.meta.url), "utf8"));
const db = new DatabaseSync(process.argv[2]);
try {
	const set = db.prepare("UPDATE _emdash_collections SET url_pattern = ? WHERE slug = ? AND url_pattern IS NULL");
	for (const { slug, urlPattern } of seed.collections) {
		if (urlPattern && set.run(urlPattern, slug).changes) console.log(`[collections] ${slug} → ${urlPattern}`);
	}
	const old = db.prepare("SELECT hidden FROM _emdash_collections WHERE slug = 'about'").get();
	if (old && !old.hidden) {
		const { n } = db.prepare("SELECT count(*) AS n FROM ec_about").get();
		if (n) console.log(`[collections] 「自我介紹」還有 ${n} 份內容，先不隱藏；請把內容搬到「編輯網站 → 關於我」`);
		else {
			db.prepare("UPDATE _emdash_collections SET hidden = 1 WHERE slug = 'about'").run();
			console.log("[collections] 隱藏「自我介紹」（改到「編輯網站」）");
		}
	}
} finally {
	db.close();
}
