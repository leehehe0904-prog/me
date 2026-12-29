/**
 * 補上 EmDash 後台還沒翻成繁體中文的句子（admin.zh-TW.json：英文原文 → 中文）。
 *
 * 只補內建翻譯仍是英文的句子；之後套件更新、官方翻好了，就會用官方的。
 * 對不到原文的（官方改了英文或已經翻好）會在建置時列出來，不會讓建置失敗。
 */
import { readFileSync } from "node:fs";
import { dirname, join, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { compileMessage } from "@lingui/message-utils/compileMessage";

const LOCALE = "zh-TW";
const EXTRA = JSON.parse(readFileSync(new URL("./admin.zh-TW.json", import.meta.url), "utf8"));

const compile = (text) => (text.includes("{") ? compileMessage(text) : [text]);

export async function buildOverrides() {
	const dist = dirname(fileURLToPath(import.meta.resolve("@emdash-cms/admin")));
	const load = async (code) => (await import(pathToFileURL(join(dist, "locales", code, "messages.mjs")).href)).messages;
	const [en, tw] = await Promise.all([load("en"), load(LOCALE)]);

	// 英文原文 → 內建翻譯仍是英文的句子編號（同一句可能用在好幾個地方）
	const untranslated = new Map();
	for (const [id, message] of Object.entries(en)) {
		const key = JSON.stringify(message);
		if (JSON.stringify(tw[id] ?? message) !== key) continue;
		untranslated.set(key, [...(untranslated.get(key) ?? []), id]);
	}

	const overrides = {};
	const unused = [];
	for (const [source, text] of Object.entries(EXTRA)) {
		const ids = untranslated.get(JSON.stringify(compile(source)));
		if (!ids) unused.push(source);
		for (const id of ids ?? []) overrides[id] = compile(text);
	}
	return { dist, overrides, unused };
}

/** Vite 外掛：建置時把上面的翻譯併進後台的繁體中文檔 */
export function adminZhTW() {
	let ready;
	return {
		name: "admin-zh-tw",
		enforce: "pre",
		async transform(code, id) {
			const file = id.split("?")[0].split("/").join(sep);
			if (!file.includes(`${sep}@emdash-cms${sep}admin${sep}dist${sep}`)) return;
			if (!code.includes(`locales/${LOCALE}/`) && !file.includes(`${sep}locales${sep}${LOCALE}${sep}`)) return;
			if (!/\bconst messages\s*=/.test(code)) return;
			ready ??= buildOverrides().then((result) => {
				if (result.unused.length) this.warn(`${result.unused.length} 句翻譯已經用不到：\n${result.unused.join("\n")}`);
				return result;
			});
			const { overrides } = await ready;
			return {
				code: `${code}\nfor (const [id, text] of Object.entries(${JSON.stringify(overrides)})) if (id in messages) messages[id] = text;\n`,
				map: null,
			};
		},
	};
}
