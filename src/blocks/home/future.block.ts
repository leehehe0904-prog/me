import { getReport, STATUS, type Status } from "@/content/report";
import { defineBlock } from "../define";

export type Future = { dream: string; goals: { goal: string; note: string; status: Status }[] };

/** 首頁的「未來規劃」和學習報告的「接下來的目標」用同一份 */
export const future = defineBlock<Future>({
  id: "home.future",
  title: "未來規劃",
  group: "首頁",
  path: "/#future",
  fields: {
    dream: { kind: "text", label: "我的夢想" },
    goals: {
      kind: "list",
      label: "接下來的目標",
      item: "目標",
      fields: {
        goal: { kind: "line", label: "目標" },
        note: { kind: "line", label: "說明", optional: true },
        status: { kind: "choice", label: "進度", options: STATUS },
      },
    },
  },
  content: (lang) => {
    const { dream, nextGoals } = getReport(lang);
    return { dream, goals: nextGoals };
  },
});
