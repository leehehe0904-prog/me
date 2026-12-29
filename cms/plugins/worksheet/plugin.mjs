import { definePlugin } from "emdash";

export const createPlugin = () =>
	definePlugin({
		id: "worksheet",
		version: "1.0.0",
		admin: { fieldWidgets: [{ name: "answers", label: "學習單作答", fieldTypes: ["json"] }] },
	});
