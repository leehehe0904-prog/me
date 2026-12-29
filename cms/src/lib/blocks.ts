import { isRecord, parse } from "../../plugins/shared/json";
import { findBlock, MEDIA, type Field, type Fields } from "../../plugins/site/blocks";

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const size = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v > 0 ? v : undefined);

function picture(v: unknown) {
	if (!isRecord(v)) return null;
	const asset = text(v.asset);
	if (/^[\w-]+$/.test(asset)) return { asset };
	const url = text(v.url);
	return url.startsWith(MEDIA) && !url.includes("..") ? { url, width: size(v.width), height: size(v.height) } : null;
}

function link(v: unknown) {
	const url = text(v);
	return /^https?:\/\//i.test(url) && URL.canParse(url) ? url : "";
}

/** 照欄位定義整理一個值：型別不對的換成空的，前台才不會顯示到一半壞掉 */
function clean(field: Field, v: unknown): unknown {
	switch (field.kind) {
		case "line":
			return text(v).replace(/\s*\n\s*/g, " ");
		case "text":
			return text(v);
		case "link":
			return link(v);
		case "choice": {
			const options = Object.keys(field.options ?? {});
			return options.includes(v as string) ? v : options[0];
		}
		case "lines":
			return Array.isArray(v) ? v.map(text).filter(Boolean) : [];
		case "picture":
			return picture(v);
		case "list":
			return Array.isArray(v) ? v.map((x) => item(field.fields ?? {}, x)).filter((x) => x !== null) : [];
	}
}

const empty = (v: unknown) => v === null || v === "" || (Array.isArray(v) && v.length === 0);

/** 清單的一項；必填的欄位全部空白就不顯示（例如按了「新增」但還沒寫） */
function item(fields: Fields, v: unknown) {
	const from = isRecord(v) ? v : {};
	const out = Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, clean(f, from[k])]));
	const written = Object.entries(fields).some(([k, f]) => !f.optional && f.kind !== "choice" && !empty(out[k]));
	return written ? out : null;
}

/** 把後台存的內容整理成前台要的格式。留白的欄位不輸出，前台會顯示原本的內容；可以留白的（optional）照樣輸出 */
export function toBlock(value: unknown) {
	const saved = parse(value);
	const block = findBlock(saved.block);
	if (!block) return null;
	const from = isRecord(saved.content) ? saved.content : {};
	const content: Record<string, unknown> = {};
	for (const [k, field] of Object.entries(block.fields)) {
		const v = clean(field, from[k]);
		if (!empty(v) || (field.optional && k in from)) content[k] = v;
	}
	return { id: block.id, content };
}
