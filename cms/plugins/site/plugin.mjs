import { definePlugin } from "emdash";

export const createPlugin = () =>
	definePlugin({
		id: "site",
		version: "1.0.0",
		admin: {
			pages: [{ path: "/", label: "編輯網站", icon: "pencil-simple" }],
			fieldWidgets: [{ name: "block", label: "區塊內容", fieldTypes: ["json"] }],
		},
	});
