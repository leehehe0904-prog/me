import type { APIRoute } from "astro";
import { getEmDashCollection } from "emdash";

import { toWorksheet } from "../../lib/worksheet";

export const prerender = false;

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/**
 * 公開、唯讀：學生發佈的學習單和自我介紹，給作品集網站讀。
 * 只輸出「已發佈」的內容和下面列出的欄位；草稿、帳號等資料不會出現在這裡。
 */
export const GET: APIRoute = async () => {
	const headers = {
		"Content-Type": "application/json; charset=utf-8",
		"Access-Control-Allow-Origin": "*",
	};
	// 舊的在前，新的在後：同一張學習單發佈過好幾份時，用最後發佈的那一份
	const query = { status: "published", orderBy: { published_at: "asc" }, limit: 100 } as const;
	const [sheets, about] = await Promise.all([
		getEmDashCollection("worksheets", query),
		getEmDashCollection("about", query),
	]);
	const error = sheets.error ?? about.error;
	if (error) {
		console.error("student.json:", error);
		return new Response(JSON.stringify({ error: "unavailable" }), { status: 500, headers });
	}

	const worksheets: Record<string, object> = {};
	for (const { data } of sheets.entries) {
		const w = toWorksheet(data.answers);
		if (w) worksheets[w.sheet] = w.saved;
	}
	const me = about.entries.at(-1)?.data;

	return new Response(
		JSON.stringify({
			worksheets,
			about: me
				? {
						intro: text(me.intro).split(/\n+/).map(text).filter(Boolean),
						card: [me.age, me.identity, me.sport, me.learning].map(text),
					}
				: null,
		}),
		// 不留快取：發佈完馬上按「即時檢視」就要看到新的
		{ headers: { ...headers, "Cache-Control": "no-cache" } },
	);
};
