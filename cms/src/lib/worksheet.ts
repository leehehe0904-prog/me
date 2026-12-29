import data from "../../plugins/worksheet/sheets.json";

const record = (v: unknown): Record<string, unknown> =>
	v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const pick = <T>(v: unknown, ok: (x: unknown) => x is T): Record<string, T> =>
	Object.fromEntries(Object.entries(record(v)).filter((e): e is [string, T] => ok(e[1])));
const isText = (x: unknown): x is string => typeof x === "string";
const isNumber = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x);

export const sheetPath = (id: unknown) => data.sheets.find((s) => s.id === id)?.path;

/** 把後台存的答案整理成前台要的格式：只留認得的欄位，型別不對的丟掉，前台才不會顯示到一半壞掉 */
export function toWorksheet(value: unknown) {
	const v = record(value);
	if (!isText(v.sheet) || !sheetPath(v.sheet)) return null;
	const m = Object.fromEntries(Object.entries(record(v.m)).map(([k, rows]) => [k, pick(rows, isNumber)]));
	return {
		sheet: v.sheet,
		saved: {
			name: isText(v.name) ? v.name : "",
			date: isText(v.date) ? v.date : "",
			a: pick(v.a, isText),
			m,
			c: pick(v.c, isNumber),
		},
	};
}
