export const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** json 欄位的內容；從資料庫直接讀的時候是字串。不是物件的話當成空的 */
export function parse(value: unknown): Record<string, unknown> {
	let v = value;
	if (typeof v === "string") {
		try {
			v = JSON.parse(v);
		} catch {
			return {};
		}
	}
	return isRecord(v) ? v : {};
}
