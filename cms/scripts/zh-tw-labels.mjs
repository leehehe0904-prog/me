/**
 * EmDash 建立資料庫時會放進兩個英文名稱的內建分類法（Categories、Tags），語言記成 en。
 * 這裡改成中文名稱和 zh-TW（和 astro.config 的 i18n 一致）。每次啟動都會執行，已經改過名字的不會動。
 *
 * 用法：node scripts/zh-tw-labels.mjs <data.db>
 */
import { DatabaseSync } from "node:sqlite";

const LABELS = [
	["taxdef_category", "Categories", "分類"],
	["taxdef_tag", "Tags", "標籤"],
];

const db = new DatabaseSync(process.argv[2]);
try {
	const rename = db.prepare("UPDATE _emdash_taxonomy_defs SET label = ?, label_singular = ? WHERE id = ? AND label = ?");
	const relocale = db.prepare(
		`UPDATE _emdash_taxonomy_defs SET locale = 'zh-TW' WHERE id = ? AND locale = 'en'
		 AND NOT EXISTS (SELECT 1 FROM _emdash_taxonomy_defs o WHERE o.name = _emdash_taxonomy_defs.name AND o.locale = 'zh-TW')`,
	);
	for (const [id, from, to] of LABELS) {
		if (rename.run(to, to, id, from).changes) console.log(`[labels] ${from} → ${to}`);
		relocale.run(id);
	}
} finally {
	db.close();
}
