import { getWork, getWorks, workSlugs, type Work } from "@/content/works";
import type { Lang } from "@/lib/i18n";
import { defineBlock, type Picture } from "../define";
import { workBlockId } from "../util";

/** 作品裡可以在後台改的部分。名稱、封面、遊玩連結和「怎麼教的」留在 src/content/works.ts */
export type WorkContent = Pick<
  Work,
  "genre" | "summary" | "intro" | "features" | "controls" | "process" | "learned" | "tech" | "platform"
> & { gallery: { picture: Picture | null; caption: string }[] };

const point = {
  title: { kind: "line", label: "標題" },
  body: { kind: "text", label: "內容" },
} as const;

/** /_next/static/media/arena-2.a1b2c3.webp → arena-2 */
const assetName = (src: string) => src.split("/").pop()!.split(".")[0];

function workContent(w: Work): WorkContent {
  const { genre, summary, intro, features, controls, process, learned, tech, platform } = w;
  const gallery = w.gallery.map((g) => ({ picture: { asset: assetName(g.src.src) }, caption: g.caption ?? "" }));
  return { genre, summary, intro, features, gallery, controls, process, learned, tech, platform };
}

/** 網站裡原本的截圖：檔名 → 圖片，給 BlockPicture 用 */
export const workShots = (w: Work) => Object.fromEntries(w.gallery.map((g) => [assetName(g.src.src), g]));

/** 首頁列表和詳細頁開頭要用、但不能在後台改的資料（只挑需要的，不要把整份作品送到瀏覽器） */
export const workCard = ({ slug, index, title, subtitle, year, play, cover, making }: Work) => ({
  slug,
  index,
  title,
  subtitle,
  year,
  play,
  cover,
  making,
});
export type WorkCard = ReturnType<typeof workCard>;

export const workBlock = (slug: string) =>
  defineBlock<WorkContent>({
    id: workBlockId(slug),
    title: getWork(slug, "zh")!.title,
    group: "作品",
    path: `/works/${slug}/`,
    fields: {
      summary: { kind: "text", label: "一句話介紹", hint: "首頁和作品頁最上面都會用到" },
      genre: { kind: "line", label: "類型" },
      intro: { kind: "lines", label: "關於這款遊戲", hint: "換行就是新的一段" },
      features: { kind: "list", label: "亮點", item: "亮點", fields: point },
      gallery: {
        kind: "list",
        label: "畫面",
        item: "圖片",
        optional: true,
        fields: {
          picture: { kind: "picture", label: "圖片" },
          caption: { kind: "line", label: "圖片說明", optional: true },
        },
      },
      controls: {
        kind: "list",
        label: "操作方式",
        item: "操作",
        fields: {
          keys: { kind: "line", label: "按鍵", hint: "兩種都可以時用「 / 」隔開，例如：P / Esc" },
          action: { kind: "line", label: "做什麼" },
        },
      },
      process: { kind: "list", label: "製作過程", item: "步驟", fields: point },
      learned: { kind: "lines", label: "學習到什麼", hint: "一行一項" },
      tech: { kind: "lines", label: "使用技術", hint: "一行一項" },
      platform: { kind: "line", label: "可以在哪裡玩" },
    },
    content: (lang: Lang) => workContent(getWorks(lang).find((w) => w.slug === slug)!),
  });

export const workBlocks = workSlugs.map(workBlock);
