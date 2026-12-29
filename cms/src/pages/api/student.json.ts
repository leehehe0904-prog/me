import type { APIRoute } from "astro";

import { toBlock } from "../../lib/blocks";
import { published } from "../../lib/published";
import { toWorksheet } from "../../lib/worksheet";

export const prerender = false;

/**
 * 公開、唯讀：學生發佈的學習單和網站區塊，給作品集網站讀。
 * 只輸出「已發佈」的內容和認得的欄位；草稿、帳號等資料不會出現在這裡。
 */
export const GET: APIRoute = async () => {
	const headers = {
		"Content-Type": "application/json; charset=utf-8",
		"Access-Control-Allow-Origin": "*",
	};
	try {
		const [sheets, saved] = await Promise.all([published("worksheets", "answers"), published("blocks", "content")]);
		// 同一張學習單或同一個區塊有好幾份時，用最後寫的那一份
		const worksheets: Record<string, object> = {};
		for (const answers of sheets) {
			const w = toWorksheet(answers);
			if (w) worksheets[w.sheet] ??= w.saved;
		}
		const blocks: Record<string, object> = {};
		for (const value of saved) {
			const b = toBlock(value);
			if (b) blocks[b.id] ??= b.content;
		}
		// 不留快取：發佈完馬上按「即時檢視」就要看到新的
		return new Response(JSON.stringify({ worksheets, blocks }), { headers: { ...headers, "Cache-Control": "no-cache" } });
	} catch (error) {
		console.error("student.json:", error);
		return new Response(JSON.stringify({ error: "unavailable" }), { status: 500, headers });
	}
};
