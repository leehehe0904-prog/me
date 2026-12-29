import { getProfile } from "@/content/profile";
import { defineBlock } from "../define";

export type About = {
  lead: string;
  topics: { title: string; body: string }[];
  card: { label: string; value: string }[];
};

export const about = defineBlock<About>({
  id: "home.about",
  title: "關於我",
  group: "首頁",
  path: "/#about",
  fields: {
    lead: { kind: "text", label: "開頭的自我介紹", hint: "字會比較大，兩三句就好" },
    topics: {
      kind: "list",
      label: "想多說的事",
      item: "主題",
      optional: true,
      fields: {
        title: { kind: "line", label: "標題" },
        body: { kind: "text", label: "內容" },
      },
    },
    card: {
      kind: "list",
      label: "個人小卡",
      item: "資料",
      fields: {
        label: { kind: "line", label: "名稱", hint: "例如：年齡" },
        value: { kind: "line", label: "內容", hint: "例如：11 歲" },
      },
    },
  },
  content: (lang) => getProfile(lang).about,
});
