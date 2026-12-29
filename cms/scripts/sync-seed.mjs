/**
 * seed.json 後來新增的內容類型（例如學習單），替已經建好的資料庫補上。已經有的內容類型和文章都不動。
 *
 * 在複本上做，全部成功才換過去；中途失敗就保留原本的資料庫，網站照常啟動。
 * 要在後台啟動之前執行，這時候沒有別的程式在用資料庫。
 *
 * 用法：node scripts/sync-seed.mjs <data.db>
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const file = process.argv[2];
const path = (p) => fileURLToPath(new URL(p, import.meta.url));
const wanted = JSON.parse(readFileSync(path("../seed/seed.json"), "utf8")).collections;

function missing(db) {
	const have = new Set(db.prepare("SELECT slug FROM _emdash_collections").all().map((r) => r.slug));
	return wanted.filter((c) => !have.has(c.slug)).map((c) => c.label);
}

const db = new DatabaseSync(file);
let todo;
try {
	todo = missing(db);
	// 還在 -wal 裡的內容寫回主檔，複製一個檔案就完整
	if (todo.length) db.exec("PRAGMA wal_checkpoint(TRUNCATE)");
} finally {
	db.close();
}

if (todo.length) {
	const copy = `${file}.sync`;
	const clean = () => ["", "-wal", "-shm"].forEach((ext) => rmSync(copy + ext, { force: true }));
	clean();
	try {
		copyFileSync(file, copy);
		execFileSync(
			process.execPath,
			[
				path("../node_modules/emdash/dist/cli/index.mjs"),
				...["seed", path("../seed/seed.json"), "--database", copy, "--uploads-dir", join(dirname(file), "uploads"), "--no-content"],
			],
			{ stdio: ["ignore", "pipe", "pipe"] },
		);
		const check = new DatabaseSync(copy);
		try {
			if (missing(check).length) throw new Error("套用後還是缺少內容類型");
			check.exec("PRAGMA wal_checkpoint(TRUNCATE)");
		} finally {
			check.close();
		}
		for (const ext of ["-wal", "-shm"]) rmSync(file + ext, { force: true });
		renameSync(copy, file);
		console.log(`[seed] 新增內容類型：${todo.join("、")}`);
	} catch (e) {
		console.error(`[seed] 沒有新增 ${todo.join("、")}，資料庫維持原樣：${e.stderr?.toString() || e.message}`);
	} finally {
		clean();
	}
}
