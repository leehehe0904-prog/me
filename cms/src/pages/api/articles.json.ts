import type { APIRoute } from "astro";
import { getEmDashCollection } from "emdash";

export const prerender = false;

/**
 * 公開、唯讀的文章清單，給作品集網站讀。
 * 只輸出「已發布」的文章和下面列出的欄位；草稿、作者帳號等資料不會出現在這裡。
 */
export const GET: APIRoute = async () => {
	const headers = {
		"Content-Type": "application/json; charset=utf-8",
		"Access-Control-Allow-Origin": "*",
	};
	const { entries, error } = await getEmDashCollection("articles", {
		status: "published",
		orderBy: { published_at: "asc" },
		limit: 100,
	});
	if (error) {
		console.error("articles.json:", error);
		return new Response(JSON.stringify({ error: "unavailable" }), { status: 500, headers });
	}

	const articles = entries.map(({ id, data }) => ({
		slug: data.slug ?? id,
		title: data.title,
		topic: data.topic,
		excerpt: data.excerpt ?? "",
		publishedAt: data.publishedAt?.toISOString() ?? null,
		content: data.content ?? [],
	}));

	return new Response(JSON.stringify({ articles }), {
		headers: { ...headers, "Cache-Control": "public, max-age=60" },
	});
};
