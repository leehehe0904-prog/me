import type { APIRoute } from "astro";
import { getEmDashEntry } from "emdash";

import { parse } from "../../../plugins/shared/json";
import { findBlock } from "../../../plugins/site/blocks";

export const prerender = false;

/** 後台區塊的即時檢視：依照代稱找到是哪一個區塊，轉到它在前台的位置（還沒發佈的看不到） */
export const GET: APIRoute = async ({ url, redirect }) => {
	const slug = url.searchParams.get("slug");
	const { entry } = slug ? await getEmDashEntry("blocks", slug) : { entry: null };
	return redirect(findBlock(parse(entry?.data.content).block)?.path ?? "/", 302);
};
