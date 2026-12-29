import { getAiTopics } from "@/content/learning";
import { defineBlock } from "../define";

export type Skills = { items: { name: string; body: string }[] };

export const skills = defineBlock<Skills>({
  id: "home.skills",
  title: "AI 協作開發",
  group: "首頁",
  path: "/#learning",
  fields: {
    items: {
      kind: "list",
      label: "學過的東西",
      item: "項目",
      fields: {
        name: { kind: "line", label: "名稱" },
        body: { kind: "line", label: "說明" },
      },
    },
  },
  content: (lang) => ({ items: getAiTopics(lang) }),
});
