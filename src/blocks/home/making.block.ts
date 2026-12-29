import { translator } from "@/lib/i18n";
import { defineBlock } from "../define";

export type Making = { title: string; lead: string };

export const making = defineBlock<Making>({
  id: "home.making",
  title: "我怎麼做遊戲",
  group: "首頁",
  path: "/#intro",
  fields: {
    title: { kind: "line", label: "標題" },
    lead: { kind: "text", label: "說明", hint: "顯示在動畫上面" },
  },
  content: (lang) => {
    const t = translator(lang);
    return {
      title: t("我怎麼做遊戲", "How I make a game"),
      lead: t(
        "把想法打給 AI，等它寫出來，再走進去玩。",
        "I type an idea to AI, wait while it builds, then step inside and play.",
      ),
    };
  },
});
