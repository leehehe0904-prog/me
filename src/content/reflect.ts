import type { StaticImageData } from "next/image";

import teachRandom from "@/assets/shots/slime-teach-random.webp";
import teachNoise from "@/assets/shots/slime-teach-noise.webp";
import teachFbm from "@/assets/shots/slime-teach-fbm.webp";
import teachSeaHigh from "@/assets/shots/slime-teach-sea-high.webp";

/**
 * 心得單（/works/<slug>/reflect/）：上課時老師帶著學生一起填。
 *
 * 寫題目的原則（小五）：
 * - 一題只問一件事，問「看到什麼、做了什麼」，不問抽象的「你覺得意義是什麼」。
 * - 每題附「提示」和「句子開頭」：卡住時點一下開頭，就能接著寫下去。
 * - 先回想、再解釋、最後才寫心得，難度一步一步往上。
 *
 * 填的內容只存在那台電腦的瀏覽器裡（localStorage），不會上傳。
 * 改題目時，id 不要改：已經填好的內容是用 id 對回題目的。
 */

export type Prompt = {
  id: string;
  q: string;
  hint?: string;
  /** 句子開頭：點一下會放進作答欄 */
  starters?: string[];
  /** 作答欄至少幾行 */
  lines?: number;
  shot?: { src: StaticImageData; alt: string; caption: string };
};

export type Part = {
  id: string;
  no: string;
  title: string;
  lead?: string;
  prompts?: Prompt[];
  /** 自我檢核：每一句選一個程度 */
  checks?: string[];
};

export type Reflect = {
  slug: string;
  title: string;
  /** 這次上課的範圍 */
  lesson: string;
  intro: string;
  storageKey: string;
  levels: string[];
  parts: Part[];
};

export const reflections: Reflect[] = [
  {
    slug: "slime",
    title: "史萊姆捏捏工坊 心得單",
    lesson: "F2 史萊姆製作課 · 第 3 章〈造一個世界〉第 13～15 課",
    intro:
      "跟著問題一題一題回想。不用寫得很長，但要寫出「看到什麼、做了什麼」。卡住的時候，點一下題目下面的「句子開頭」，再接著寫下去。",
    storageKey: "reflect.slime.v1",
    levels: ["還不太會", "差不多", "我會了"],
    parts: [
      {
        id: "game",
        no: "壹",
        title: "回想我的遊戲",
        lead: "先從自己做的遊戲開始，想到什麼就寫什麼。",
        prompts: [
          {
            id: "intro",
            q: "如果要向沒玩過的同學介紹〈史萊姆捏捏工坊〉，你會怎麼說？",
            hint: "說說看：玩家在哪裡？要做什麼事？賺到錢可以做什麼？",
            starters: ["在這個遊戲裡，玩家要", "賺到錢以後，可以"],
            lines: 3,
          },
          {
            id: "favorite",
            q: "遊戲裡你最喜歡哪一個地方，或哪一隻史萊姆？請描述一個畫面。",
            hint: "像拍照一樣寫下來：它是什麼顏色？在哪一個區域？旁邊有什麼？",
            starters: ["我最喜歡", "因為"],
            lines: 3,
          },
          {
            id: "fix",
            q: "做遊戲的時候，有沒有哪個地方一開始不對，後來改好了？",
            hint: "例如手機版的視角會亂轉、撞到看不見的牆。你是怎麼發現的？後來怎麼跟 AI 說？",
            starters: ["一開始", "我發現的方法是", "後來"],
            lines: 4,
          },
        ],
      },
      {
        id: "world",
        no: "貳",
        title: "教學模式：造一個世界",
        lead: "看著截圖回想上課時在教學模式裡做過的事。",
        prompts: [
          {
            id: "random",
            q: "第 13 課：用 Math.random() 做地面時，地面長什麼樣子？史萊姆為什麼走不過去？",
            hint: "可以用「像……一樣」來形容。也可以看右邊圖表上寫的「最陡」是幾度。",
            starters: ["地面像", "史萊姆走不過去，是因為"],
            lines: 3,
            shot: { src: teachRandom, alt: "用 Math.random() 做的鋸齒地面", caption: "Math.random() 的地面" },
          },
          {
            id: "noise",
            q: "改成「雜訊」以後，地面哪裡不一樣？你把起伏數 n 調到多少，史萊姆才走完全程？",
            hint: "先寫你原本猜 n 變大會怎樣，再寫實際看到什麼。",
            starters: ["我本來猜", "結果 n 變大的時候", "我調到 n = "],
            lines: 4,
            shot: { src: teachNoise, alt: "改用雜訊後平滑的山坡", caption: "改成雜訊以後" },
          },
          {
            id: "layers",
            q: "第 14 課：只有一兩層雜訊時，山長什麼樣子？一層一層加上去以後，多了什麼？",
            hint: "第一層像大山，那後面幾層像什麼？山丘？小土堆？石頭？",
            starters: ["只有兩層的時候", "疊到 6 層以後，多了"],
            lines: 3,
            shot: { src: teachFbm, alt: "疊了 6 層雜訊的地形", caption: "一層一層疊出山" },
          },
          {
            id: "sea",
            q: "第 15 課：把海平面往上拉、水淹上來時，島的數量怎麼變？為什麼一大塊陸地會變成好幾座島？",
            hint: "想想浴缸放水：低的地方先被淹掉，剩下露出來的是哪裡？",
            starters: ["海平面升高的時候，島", "因為比海平面低的地方"],
            lines: 4,
            shot: { src: teachSeaHigh, alt: "海平面升高後剩下三座島", caption: "水淹上來，剩下 3 座島" },
          },
          {
            id: "beach",
            q: "回到月光谷找一找：沙灘都在哪裡？為什麼沙灘一定在海邊？",
            hint: "看第 15 課的程式碼：比海平面高一點點（+ 0.25 以內）的地方，會塗成什麼顏色？",
            starters: ["我在", "沙灘一定在海邊，因為"],
            lines: 3,
          },
        ],
      },
      {
        id: "how",
        no: "參",
        title: "我是怎麼學會的",
        lead: "想一想自己「怎麼學」，不只是「學了什麼」。",
        prompts: [
          {
            id: "guess",
            q: "今天哪一次「先猜、再試」，結果和你猜的不一樣？",
            hint: "寫出三件事：你猜了什麼、實際發生什麼、你覺得為什麼會不一樣。",
            starters: ["我本來以為", "結果", "我想原因是"],
            lines: 4,
          },
          {
            id: "prompt",
            q: "如果要請 AI 幫你做一張「有 3 座小島、海邊有沙灘」的地圖，你會怎麼說？把你會打的句子寫下來。",
            hint: "用上今天學到的詞：雜訊、一層一層疊、海平面、沙灘。說得越清楚，AI 越不用猜。",
            starters: ["請幫我做一張地圖："],
            lines: 3,
          },
          {
            id: "question",
            q: "還有哪裡不太懂，下次想問老師？",
            hint: "寫一個問題就好。不懂沒關係，問得出問題就是進步。",
            starters: ["我還不懂"],
            lines: 2,
          },
        ],
      },
      {
        id: "check",
        no: "肆",
        title: "給自己打個勾",
        lead: "每一句選一個最接近的。老實選就好，「還不太會」就是下次要練的地方。",
        checks: [
          "我能說出 Math.random() 和雜訊做出來的地面哪裡不一樣",
          "我知道起伏數 n 調大、調小，路會變怎樣",
          "我能說出為什麼一層一層疊，山就有細節",
          "我能說出海平面怎麼決定哪裡是海、哪裡是陸地",
          "我能自己拖數字，完成教學模式的小任務",
        ],
      },
      {
        id: "essay",
        no: "伍",
        title: "寫心得",
        prompts: [
          {
            id: "essay",
            q: "這次上課的心得",
            hint: "照這個順序寫：我學到了什麼 → 哪裡最讓我驚訝 → 以後想用它做什麼。至少寫五句。",
            starters: ["這次上課，我學到了", "最讓我驚訝的是", "以後我想用它來"],
            lines: 8,
          },
        ],
      },
      {
        id: "teacher",
        no: "陸",
        title: "老師的話",
        prompts: [
          {
            id: "teacher",
            q: "老師的回饋",
            hint: "老師填寫：這堂課看到的進步、下次可以試試的事。",
            lines: 4,
          },
        ],
      },
    ],
  },
];

export const getReflect = (slug: string) => reflections.find((r) => r.slug === slug);
