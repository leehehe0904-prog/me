/**
 * 第一次啟動時先建好管理員，並把首次設定標成完成。
 *
 * EmDash 原本的規則是「第一個完成設定的人就是管理員」，網站一公開就可能被別人搶先。
 * 先建好帳號，之後用同一個信箱的 Google 帳號登入，EmDash 會自動接到這個帳號。
 *
 * 用法：ADMIN_EMAIL=... node scripts/ensure-admin.mjs <data.db>
 */
import { randomBytes } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

const file = process.argv[2];
if (!file) throw new Error("用法：node scripts/ensure-admin.mjs <data.db>");

const db = new DatabaseSync(file);
try {
	const { n } = db.prepare("SELECT count(*) AS n FROM users").get();
	if (n > 0) {
		console.log(`[admin] 已經有 ${n} 個帳號，不更動`);
	} else {
		const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			throw new Error("還沒有任何帳號，也沒有設定 ADMIN_EMAIL。為了不讓別人搶先成為管理員，不啟動後台。");
		}
		const now = new Date().toISOString();
		const option = db.prepare(
			"INSERT INTO options (name, value) VALUES (?, ?) ON CONFLICT (name) DO UPDATE SET value = excluded.value",
		);
		db.exec("BEGIN IMMEDIATE");
		db.prepare(
			"INSERT INTO users (id, email, name, role, email_verified, created_at, updated_at) VALUES (?, ?, ?, 50, 1, ?, ?)",
		).run(randomBytes(16).toString("hex"), email, "管理員", now, now);
		option.run("emdash:setup_complete", "true");
		option.run("emdash:site_title", JSON.stringify("軒赫的文章後台"));
		if (process.env.EMDASH_SITE_URL) option.run("emdash:site_url", JSON.stringify(process.env.EMDASH_SITE_URL));
		db.exec("COMMIT");
		console.log("[admin] 已建立管理員");
	}
} finally {
	db.close();
}
