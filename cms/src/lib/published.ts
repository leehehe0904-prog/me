import { getDb } from "emdash/runtime";

/**
 * 某個內容類型裡已發佈的 json 欄位，最後寫的在前面。
 * 用版本編號（ULID，照時間遞增）排序：重新發佈時 published_at 不會變，不能用來判斷哪一份比較新。
 */
export async function published(collection: "blocks" | "worksheets", field: string): Promise<unknown[]> {
	const db = await getDb();
	const query = db
		.selectFrom(`ec_${collection}` as never)
		.select(field as never)
		.where("status" as never, "=", "published" as never)
		.where("deleted_at" as never, "is", null as never)
		.orderBy("live_revision_id" as never, "desc");
	const rows = (await query.execute()) as Record<string, unknown>[];
	return rows.map((r) => r[field]);
}
