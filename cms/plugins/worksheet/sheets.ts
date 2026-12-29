import { parse as parseJson } from "../shared/json";
import data from "./sheets.json";

/** 填好的內容，格式和前台的 src/lib/sheet.ts 一樣，多一個 sheet：是哪一張學習單 */
export type Saved = {
	sheet?: string;
	name?: string;
	date?: string;
	a?: Record<string, string>;
	m?: Record<string, Record<string, number>>;
	c?: Record<string, number>;
};
type Field = { id: string; label: string; placeholder?: string; lines?: number };
export type Item = {
	kind: string;
	id: string;
	q: string;
	hint?: string;
	starters?: string[];
	lines?: number;
	look?: boolean;
	items?: string[];
	rows?: string[];
	options?: string[];
	fields?: Field[];
};
type Part = { id: string; no: string; title: string; lead?: string; look?: boolean; items?: Item[]; checks?: string[] };
export type Sheet = {
	id: string;
	title: string;
	group: string;
	path: string;
	local: string;
	levels: string[];
	parts: Part[];
	answers?: Saved;
};
export const SHEETS = data.sheets as Sheet[];

export const has = (v: number | undefined): v is number => v != null && v >= 0;
export const filled = (s: string | undefined) => !!s?.trim();
export const anything = (d: Saved) =>
	Object.values(d.a ?? {}).some(filled) ||
	Object.values(d.m ?? {}).some((r) => Object.values(r).some(has)) ||
	Object.values(d.c ?? {}).some(has);

export const parse = (value: unknown) => parseJson(value) as Saved;

const today = () => {
	const d = new Date();
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** 選好學習單：帶入以前在這台電腦的網頁上寫過的答案，沒有的話帶入網站上現有的答案 */
export function start(sheet: Sheet): Saved {
	let from: Saved = {};
	try {
		from = parse(localStorage.getItem(sheet.local));
	} catch {
		// 瀏覽器不給讀的話就從空白開始
	}
	if (!anything(from)) from = sheet.answers ?? {};
	const { name, date, a, m, c } = from;
	return { sheet: sheet.id, name: name || data.name, date: date || today(), a: a ?? {}, m: m ?? {}, c: c ?? {} };
}
