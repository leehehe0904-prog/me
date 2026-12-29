import { defineBlock, type Picture } from "../define";

export type More = { items: { title: string; body: string; picture: Picture | null; link: string }[] };

/** 四款作品以外的小作品：不用寫程式，在後台就能新增。空的時候首頁不會顯示這一塊 */
export const more = defineBlock<More>({
  id: "home.more",
  title: "更多作品",
  group: "首頁",
  path: "/#more",
  fields: {
    items: {
      kind: "list",
      label: "新的作品",
      item: "作品",
      optional: true,
      fields: {
        title: { kind: "line", label: "名稱" },
        body: { kind: "text", label: "介紹" },
        picture: { kind: "picture", label: "圖片", optional: true },
        link: { kind: "link", label: "連結", hint: "可以玩或觀看的網址，沒有就留白", optional: true },
      },
    },
  },
  content: () => ({ items: [] }),
});
