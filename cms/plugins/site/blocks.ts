import data from "./blocks.json";

/** 欄位的種類，和前台的 src/blocks/define.ts 一樣 */
export type Field = {
	kind: "line" | "text" | "link" | "lines" | "choice" | "picture" | "list";
	label: string;
	hint?: string;
	optional?: boolean;
	/** choice：值 → 顯示的字 */
	options?: Record<string, string>;
	/** list：一項的名稱和裡面的欄位 */
	item?: string;
	fields?: Fields;
};
export type Fields = Record<string, Field>;
export type Content = Record<string, unknown>;
export type Block = {
	id: string;
	title: string;
	group: string;
	path: string;
	fields: Fields;
	/** 網站裡原本的內容 */
	content: Content;
};
/** 後台「內容」欄位存的格式：是哪一個區塊、寫了什麼 */
export type SavedBlock = { block?: string; content?: Content };

export const BLOCKS = data.blocks as unknown as Block[];
export const findBlock = (id: unknown) => BLOCKS.find((b) => b.id === id);

/** 後台上傳的圖片都在這個路徑底下 */
export const MEDIA = "/_emdash/api/media/file/";
export const GROUPS = [...new Set(BLOCKS.map((b) => b.group))];
