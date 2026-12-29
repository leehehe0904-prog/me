import { translator } from "@/lib/i18n";
import { defineBlock } from "../define";

export type Hero = { line: string; doing: string; accent: string };

export const hero = defineBlock<Hero>({
  id: "home.hero",
  title: "開場",
  group: "首頁",
  path: "/",
  fields: {
    line: { kind: "line", label: "第一行", hint: "用一句話說你是誰" },
    doing: { kind: "line", label: "第二行" },
    accent: { kind: "line", label: "要強調的詞", hint: "接在第二行後面，會變成紅色、畫底線" },
  },
  content: (lang) => {
    const t = translator(lang);
    return {
      line: t("十一歲的自學生，", "Eleven, homeschooled,"),
      doing: t("每天自己安排", "planning each day's "),
      accent: t("要學的事", "learning"),
    };
  },
});
