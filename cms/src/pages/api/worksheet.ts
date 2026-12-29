import type { APIRoute } from "astro";
import { getEmDashEntry } from "emdash";

import { sheetPath } from "../../lib/worksheet";

export const prerender = false;

/** 後台「學習單」的即時檢視：依照代稱找到是哪一張，轉到前台那一頁（還沒發佈的看不到） */
export const GET: APIRoute = async ({ url, redirect }) => {
	const slug = url.searchParams.get("slug");
	const { entry } = slug ? await getEmDashEntry("worksheets", slug) : { entry: null };
	const answers = entry?.data.answers as { sheet?: unknown } | undefined;
	return redirect(sheetPath(answers?.sheet) ?? "/#works", 302);
};
