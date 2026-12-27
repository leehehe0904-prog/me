import type { StaticImageData } from "next/image";
import type { Lang } from "@/lib/i18n";
import { C_LESSONS } from "./learning";
import { translate } from "./translate";

import mirrorWide from "@/assets/shots/slime-mirror-wide.webp";
import mirrorZoom from "@/assets/shots/slime-mirror-zoom.webp";

/**
 * 心得單（/works/<slug>/reflect/）：上課時老師帶著學生一起填。
 *
 * 寫題目的原則（小五）：
 * - 一題只問一件事，問「看到什麼、做了什麼、會怎麼說」，不考名詞解釋。
 * - 寫字的題目附「提示」和「句子開頭」：卡住時點一下開頭，就能接著寫下去。
 * - 穿插不用寫字的題目（排順序、連連看、選一選），一堂課寫得完。
 *
 * 填的內容只存在那台電腦的瀏覽器裡（localStorage），不會上傳。
 * 改題目時，id 不要改：已經填好的內容是用 id 對回題目的。
 */

export type Shot = { src: StaticImageData; alt: string; caption: string };

type Base = { id: string; q: string; hint?: string };

/** 寫字 */
export type TextItem = Base & {
  kind: "text";
  /** 句子開頭：點一下會放進作答欄 */
  starters?: string[];
  /** 作答欄至少幾行 */
  lines?: number;
  shots?: Shot[];
};
/** 排順序：每一項填 1～n。answer[i]＝第 i 項的參考順序 */
export type OrderItem = Base & { kind: "order"; items: string[]; answer: number[]; note?: string };
/** 連連看：每一列從下拉選單選一個。answer[i]＝第 i 列對到 options 的第幾個 */
export type MatchItem = Base & { kind: "match"; rows: string[]; options: string[]; answer: number[] };
/** 選一選：每一列在幾個短選項裡圈一個（沒有標準答案） */
export type PickItem = Base & { kind: "pick"; rows: string[]; options: string[] };
/** 小卡：幾個有標題的小欄位（Spec Card、派任務） */
export type CardItem = Base & {
  kind: "card";
  title: string;
  fields: { id: string; label: string; placeholder: string; lines?: number }[];
  /** 範例卡：別的功能寫好的樣子，摺起來，需要時再打開 */
  example?: { title: string; rows: [string, string][] };
};
export type Item = TextItem | OrderItem | MatchItem | PickItem | CardItem;

export type Video = {
  youtube: string;
  title: string;
  by: string;
  /** 可以直接跳過去的段落（秒） */
  marks: { t: number; label: string }[];
};

export type Part = {
  id: string;
  no: string;
  title: string;
  lead?: string;
  /** 放在題目前面的圖：分支示意圖 */
  figure?: "branches";
  video?: Video;
  items?: Item[];
  /** 自我檢核：每一句選一個程度 */
  checks?: string[];
};

/**
 * 學生填好的答案。寫了這一份，頁面就直接顯示這些答案（不能再改），不會用到瀏覽器裡存的內容。
 * 文字照學生寫的放上來，只補標點、改錯字，不改寫。
 */
export type Answers = {
  name: string;
  /** YYYY-MM-DD */
  date: string;
  /** 寫字的題目：題目 id → 內容。小卡是「題目 id.欄位 id」 */
  text: Record<string, string>;
  /** 照題目列的順序：排順序填的號碼、連連看選的代號（A、B…）、選一選圈的選項 */
  picks: Record<string, (number | string)[]>;
  /** 自我檢核：每一句選的程度 */
  checks: string[];
};

export type Reflect = {
  slug: string;
  title: string;
  /** 這次上課的範圍 */
  lesson: string;
  /** 作品頁入口上的小標籤 */
  topics: string[];
  intro: string;
  storageKey: string;
  levels: string[];
  parts: Part[];
  answers?: Answers;
};

const LEVELS = ["還不太會", "差不多", "我會了"];

/** 每款作品都有的題目：遊戲簡介、製作過程、自我檢核、心得。中間放這款遊戲自己的題目 */
function gameSheet(s: { slug: string; title: string; lesson: string; topics: string[]; own: TextItem[]; checks: string[] }): Reflect {
  return {
    slug: s.slug,
    title: s.title,
    lesson: s.lesson,
    topics: s.topics,
    intro: "回想這款遊戲是怎麼做出來的。每一題寫兩三句就好，卡住的時候點一下「句子開頭」，再接著寫下去。",
    storageKey: `reflect.${s.slug}.v1`,
    levels: LEVELS,
    parts: [
      {
        id: "about",
        no: "壹",
        title: "遊戲簡介",
        items: [
          {
            kind: "text",
            id: "pitch",
            q: "如果要跟沒玩過的朋友介紹這款遊戲，你會怎麼說？",
            hint: "可以說：玩的人是誰、要做什麼、怎樣算贏或輸。",
            starters: ["這款遊戲是", "玩的時候你要", "最好玩的地方是"],
            lines: 3,
          },
        ],
      },
      {
        id: "making",
        no: "貳",
        title: "製作過程",
        items: [
          {
            kind: "text",
            id: "first",
            q: "一開始的想法是什麼？你是怎麼跟 AI 說的？",
            starters: ["我一開始想做", "我跟 AI 說"],
            lines: 3,
          },
          {
            kind: "text",
            id: "stuck",
            q: "做的時候遇到什麼問題？後來怎麼解決？",
            hint: "先寫看到什麼怪怪的地方，再寫後來做了什麼。",
            starters: ["那時候", "後來"],
            lines: 3,
          },
        ],
      },
      { id: "inside", no: "參", title: "學習到什麼", items: s.own },
      { id: "check", no: "肆", title: "給自己打個勾", lead: "每一句選一個最接近的。老實選就好，「還不太會」就是下次要練的地方。", checks: s.checks },
      {
        id: "essay",
        no: "伍",
        title: "寫心得",
        items: [
          {
            kind: "text",
            id: "essay",
            q: "做完這款遊戲的心得",
            hint: "照這個順序寫：我學到了什麼 → 哪裡最有趣 → 如果再做一次，我會改哪裡。",
            starters: ["做這款遊戲，我學到了", "我覺得最有趣的是", "如果再做一次，我會"],
            lines: 6,
          },
        ],
      },
    ],
  };
}

const reflections: Reflect[] = [
  gameSheet({
    slug: "arena",
    title: "方塊鬥技場 學習單",
    lesson: "2D 對戰遊戲：輸入、碰撞判定、電腦對手",
    topics: ["遊戲簡介", "製作過程", "CONFIG 數值", "電腦對手", "心得"],
    own: [
      {
        kind: "text",
        id: "config",
        q: "選一個 CONFIG 裡的數字，改大或改小。改之前你猜會怎樣？真的跑起來又是怎樣？",
        hint: "例如移動速度、攻擊距離、冷卻時間。一次只改一個。",
        starters: ["我改的是", "我猜", "結果"],
        lines: 3,
      },
      {
        kind: "text",
        id: "cpu",
        q: "電腦對手怎麼決定要追你，還是要逃跑？",
        hint: "把電腦打到血量低於 30%，看看它會做什麼。",
        starters: ["電腦會追我，是因為", "它血量很低的時候"],
        lines: 3,
      },
    ],
    checks: ["我能說出這款遊戲怎麼算贏", "我會改 CONFIG 的數字，而且改之前先猜", "我能說出電腦對手什麼時候會撤退"],
  }),
  gameSheet({
    slug: "stars",
    title: "太空接星星 學習單",
    lesson: "第一個網頁小遊戲：Canvas、遊戲迴圈、亂數",
    topics: ["遊戲簡介", "製作過程", "遊戲迴圈", "亂數", "心得"],
    own: [
      {
        kind: "text",
        id: "loop",
        q: "「遊戲迴圈」每一格畫面都在重複做哪些事？",
        hint: "想想星星：它的位置變了、可能碰到飛碟，然後畫面重新畫一次。",
        starters: ["每一格畫面，電腦會先", "接著", "最後"],
        lines: 3,
      },
      {
        kind: "text",
        id: "random",
        q: "如果星星每次都從同一個地方掉下來，遊戲會變怎樣？為什麼要用亂數？",
        starters: ["如果都從同一個地方掉下來", "用亂數的好處是"],
        lines: 3,
      },
    ],
    checks: ["我能說出 HTML、CSS、JavaScript 各自負責什麼", "我能說出遊戲迴圈在做什麼", "我知道遊戲裡哪些地方用了亂數"],
  }),
  gameSheet({
    slug: "zombie",
    title: "等天光 學習單",
    lesson: "第一款 3D 遊戲：場景、燈光、連線，還有找出問題的原因",
    topics: ["遊戲簡介", "製作過程", "恐怖的氣氛", "畫面全黑的原因", "心得"],
    own: [
      {
        kind: "text",
        id: "mood",
        q: "你用了哪些方法讓醫院變得可怕？",
        hint: "想想燈光、霧、顏色和聲音。如果把燈全部打開，還會可怕嗎？",
        starters: ["為了讓醫院可怕，我們", "如果把燈全部打開"],
        lines: 3,
      },
      {
        kind: "text",
        id: "nan",
        q: "加上光暈特效後，畫面為什麼會變成全黑？用自己的話說說看。",
        hint: "有一個數值算出來「不是數字」（NaN）。它跟別的數字一起算，會怎樣？",
        starters: ["畫面變黑是因為", "下次遇到這種問題，我會先"],
        lines: 3,
      },
    ],
    checks: ["我知道 3D 世界的 x、y、z 是什麼", "我能說出燈光和霧怎麼改變氣氛", "遇到問題時，我會先問為什麼，再請 AI 修"],
  }),
  {
    slug: "slime",
    title: "和 AI 一起做遊戲 心得單",
    lesson: "和 AI 協作開發：流程、GitHub 分支、後照鏡的祕密、Spec Card、browser agent",
    topics: ["和 AI 協作的流程", "GitHub 的 commit 與分支", "後照鏡為什麼照不出東西", "用 Spec Card 說清楚需求", "讓 browser agent 幫忙測試"],
    intro:
      "回想我們怎麼和 AI 一起做〈史萊姆捏捏工坊〉。有排順序、連連看，也有要寫字的題目。寫字的題目不用寫很長，卡住的時候點一下「句子開頭」，再接著寫下去。",
    storageKey: "reflect.slime.v2",
    levels: ["還不太會", "差不多", "我會了"],
    parts: [
      {
        id: "flow",
        no: "壹",
        title: "和 AI 一起做遊戲的流程",
        lead: "一個新功能，從想到點子到大家玩得到，中間會經過好幾步。",
        items: [
          {
            kind: "order",
            id: "steps",
            q: "把和 AI 一起做一個新功能的步驟排好順序，在每一格填 1～7。",
            hint: "先找出「第一件事」和「最後一件事」，中間的再慢慢排。",
            items: [
              "把 Spec Card 交給 AI，請它寫程式",
              "合併回 main，檢查通過後更新到大家玩的網站",
              "想清楚要做什麼，寫成一張 Spec Card",
              "自己玩一次，確認好不好玩",
              "請 AI 開一個新的分支",
              "存檔（commit），寫下這次改了什麼",
              "派 browser agent 同時去測試，看有沒有東西壞掉",
            ],
            answer: [3, 7, 1, 5, 2, 6, 4],
            note: "順序不是唯一的。例如「browser agent 測試」和「自己玩一次」可以對調，說得出理由就好。",
          },
          {
            kind: "pick",
            id: "roles",
            q: "做遊戲的時候，這些事通常是誰做的？每一行圈一個。",
            hint: "沒有標準答案，照我們上課時真正的做法選。",
            rows: [
              "想遊戲的點子",
              "寫程式",
              "試玩，找出哪裡怪怪的",
              "決定好不好玩",
              "把需求寫清楚（Spec Card）",
              "同時開很多個瀏覽器測試",
            ],
            options: ["我", "AI", "一起"],
          },
          {
            kind: "text",
            id: "miss",
            q: "有沒有一次，AI 做出來的東西不是你要的？那時候你是怎麼跟它說的？後來改成怎麼說？",
            hint: "例如只說「手機不好玩」，AI 就不知道要改哪裡。",
            starters: ["一開始我跟 AI 說", "結果它做成", "後來我改成這樣說："],
            lines: 4,
          },
        ],
      },
      {
        id: "git",
        no: "貳",
        title: "GitHub：存檔和分支",
        lead: "做第 5 堂的空島時，我們沒有直接改大家在玩的版本，而是另外開了一條叫 lesson5-sky 的分支。",
        figure: "branches",
        items: [
          {
            kind: "match",
            id: "words",
            q: "連連看：這些詞是什麼意思？每一個選一個。",
            hint: "看上面的圖：灰色的線是 main，紅色的線是分支，一個一個圓點是 commit。",
            rows: ["commit", "分支（branch）", "main", "合併（merge）"],
            options: [
              "另外開一條路，試新東西不會弄壞正式版本",
              "把試好的東西放回正式版本",
              "存檔點：記下這一刻的樣子，改壞了可以回來",
              "正式版本：大家現在在玩的那一份",
            ],
            answer: [2, 0, 3, 1],
          },
          {
            kind: "text",
            id: "commit",
            q: "commit 很像遊戲裡的什麼？為什麼每做好一小步，就要 commit 一次？",
            hint: "想想遊戲的存檔點：打王打輸了，你會回到哪裡？",
            starters: ["commit 很像", "如果很久都沒有 commit，改壞了就"],
            lines: 3,
          },
          {
            kind: "text",
            id: "branch",
            q: "做空島的時候，為什麼要開 lesson5-sky 分支，不直接改 main？",
            hint: "main 是大家現在在玩的版本。如果改到一半，遊戲壞掉了會怎樣？",
            starters: ["如果直接改 main，", "開分支的好處是"],
            lines: 3,
          },
          {
            kind: "text",
            id: "ask-branch",
            q: "要開始做「後照鏡」這個新功能時，你會怎麼請 AI 開分支？把你會打的那句話寫下來。",
            hint: "幫分支取一個看得懂的名字。像 lesson5-sky，一看就知道是第 5 堂的空島。",
            starters: ["請幫我開一個新的分支，名字叫"],
            lines: 2,
          },
        ],
      },
      {
        id: "mirror",
        no: "參",
        title: "後照鏡為什麼照不出東西？",
        lead: "搭計程車去大城市的時候，車頂掛著一面後照鏡。仔細看，它什麼都沒有照出來。",
        video: {
          youtube: "40JsRZwBXPw",
          title: "為啥連 3A 遊戲也沒有真鏡子？遊戲裡的鏡子照出人臉究竟有多難？",
          by: "RnL石葉",
          marks: [
            { t: 51, label: "鏡子為什麼讓遊戲變卡" },
            { t: 98, label: "鏡子後面多放一台攝影機" },
            { t: 156, label: "三種「偷吃步」" },
            { t: 224, label: "cubemap：360 度照片" },
            { t: 345, label: "SSR：只照螢幕上看得到的" },
            { t: 461, label: "再蓋一個一模一樣的房間" },
            { t: 494, label: "汽車的後視鏡是這樣做的" },
            { t: 781, label: "重點：好看和順暢要取捨" },
          ],
        },
        items: [
          {
            kind: "text",
            id: "see",
            q: "看看遊戲裡的後照鏡：它照出了什麼？真的車子的後照鏡，應該照出什麼？",
            hint: "坐在後座往前看，真的後照鏡裡會看到誰？會看到車子後面的什麼？",
            starters: ["遊戲裡的後照鏡", "真的後照鏡會照出"],
            lines: 3,
            shots: [
              { src: mirrorWide, alt: "坐在計程車後座往前看，車頂掛著後照鏡和平安符", caption: "坐在計程車後座往前看" },
              { src: mirrorZoom, alt: "放大的後照鏡：只有灰色的框和一塊黑色，什麼都沒照出來", caption: "放大看：鏡子裡什麼都沒有照出來" },
            ],
          },
          {
            kind: "text",
            id: "cost",
            q: "影片說，遊戲裡要做一面真的鏡子，電腦要多做什麼事？畫面會變怎樣？",
            hint: "看影片 0:51：鏡子打開以後，每秒的畫面數（FPS）從 30 多掉到多少？",
            starters: ["做一面真的鏡子，電腦要", "所以畫面會"],
            lines: 3,
          },
          {
            kind: "match",
            id: "tricks",
            q: "影片介紹了幾種「假裝有鏡子」的方法。每一種的缺點是什麼？連連看。",
            hint: "看影片 2:36 之後的部分。",
            rows: [
              "乾脆不照：把鏡子塗黑，或弄得很模糊",
              "cubemap：先拍好一張 360 度照片貼上去",
              "SSR：只照螢幕上已經畫出來的東西",
              "在鏡子後面再蓋一個一模一樣的房間",
            ],
            options: [
              "照得出房間，照不出會動的人",
              "每多一面鏡子，就要多蓋一個房間",
              "什麼都照不出來，玩家會覺得怪",
              "第一人稱時照不出自己，畫面也比較糊",
            ],
            answer: [2, 0, 3, 1],
          },
          {
            kind: "text",
            id: "choose",
            q: "如果要讓史萊姆遊戲的後照鏡看起來像真的，你會選哪一種方法？為什麼？",
            hint: "我們才剛讓舊電腦也能順順地玩這個遊戲。哪一種方法比較不會讓遊戲變卡？",
            starters: ["我會選", "因為"],
            lines: 3,
          },
        ],
      },
      {
        id: "spec",
        no: "肆",
        title: "用 Spec Card 跟 AI 說清楚",
        lead: "Spec Card 是一張「需求小卡」：把要 AI 做的事分成幾格寫清楚。寫得越清楚，AI 越不用猜。",
        items: [
          {
            kind: "text",
            id: "compare",
            q: "比比看：只跟 AI 說「幫我修後照鏡」，和交給它一張寫好的 Spec Card，差在哪裡？",
            hint: "只說「幫我修後照鏡」時，AI 知道要修成什麼樣子嗎？它知道什麼東西不能弄壞嗎？",
            starters: ["只說「幫我修後照鏡」，AI 會", "寫成 Spec Card 的好處是"],
            lines: 3,
          },
          {
            kind: "card",
            id: "card",
            q: "幫後照鏡寫一張 Spec Card。",
            hint: "每一格都寫玩的人「做了什麼、看到什麼」。卡住的話，網頁上有一張寫好的範例卡（冰屋的牆壁）可以參考。",
            title: "Spec Card",
            fields: [
              { id: "title", label: "要做什麼", placeholder: "一句話說完，例如：計程車的後照鏡要……" },
              { id: "now", label: "現在的樣子", placeholder: "現在發生什麼事？在遊戲的哪裡看到的？", lines: 2 },
              { id: "want", label: "想要的樣子", placeholder: "做好以後，應該看到什麼？", lines: 2 },
              { id: "test", label: "怎麼檢查做好了", placeholder: "要在哪裡、做什麼、看到什麼，才算做好？", lines: 2 },
              { id: "keep", label: "不能弄壞的地方", placeholder: "例如：遊戲不能變卡、手機也要能玩", lines: 2 },
            ],
            example: {
              title: "範例：冰屋的牆壁不能穿過去",
              rows: [
                ["要做什麼", "冰屋的牆壁不能穿過去。"],
                ["現在的樣子", "走進雪原的冰屋，貼著牆走，畫面會穿出牆外，看到破掉的畫面。"],
                ["想要的樣子", "走到牆邊會被擋住，畫面不會跑到牆外。"],
                ["怎麼檢查做好了", "進冰屋繞著牆走一圈，再到門口的通道跳一下，都不會看到牆外。"],
                ["不能弄壞的地方", "門口還是走得進去；手機也一樣能玩。"],
              ],
            },
          },
        ],
      },
      {
        id: "agent",
        no: "伍",
        title: "讓 browser agent 幫忙測試",
        lead: "browser agent 像是好幾個小幫手：每一個都在背景自己開一個瀏覽器玩遊戲，照你給的步驟測試，再回來告訴你看到什麼。好幾個可以同時一起測。",
        items: [
          {
            kind: "card",
            id: "agents",
            q: "如果可以同時派 3 個 browser agent 去測試後照鏡，你會請它們各自測什麼？",
            hint: "每個小幫手測不一樣的事：電腦和手機、白天和晚上、進隧道的時候、遊戲會不會變卡……",
            title: "派任務",
            fields: [
              { id: "a1", label: "小幫手 1", placeholder: "要測什麼？怎麼測？", lines: 2 },
              { id: "a2", label: "小幫手 2", placeholder: "要測什麼？怎麼測？", lines: 2 },
              { id: "a3", label: "小幫手 3", placeholder: "要測什麼？怎麼測？", lines: 2 },
            ],
          },
          {
            kind: "text",
            id: "self",
            q: "小幫手可以同時測很多地方，為什麼最後你自己還是要玩一次？",
            hint: "小幫手看得到畫面有沒有壞掉，可是它知道「好不好玩」嗎？",
            starters: ["因為小幫手", "只有我自己才知道"],
            lines: 3,
          },
        ],
      },
      {
        id: "check",
        no: "陸",
        title: "給自己打個勾",
        lead: "每一句選一個最接近的。老實選就好，「還不太會」就是下次要練的地方。",
        checks: [
          "我能說出和 AI 一起做遊戲的步驟",
          "我知道 commit 和分支是做什麼用的",
          "我能說出為什麼遊戲裡很少有真的鏡子",
          "我會寫 Spec Card，把需求跟 AI 說清楚",
          "我知道 browser agent 可以幫我做什麼",
        ],
      },
      {
        id: "essay",
        no: "柒",
        title: "寫心得",
        items: [
          {
            kind: "text",
            id: "essay",
            q: "這次上課的心得",
            hint: "照這個順序寫：我學到了什麼 → 哪裡最有趣 → 下次和 AI 一起做遊戲時，我會怎麼做。至少寫五句。",
            starters: ["這次上課，我學到了", "我覺得最有趣的是", "下次和 AI 一起做遊戲時，我會"],
            lines: 8,
          },
        ],
      },
    ],
    answers: {
      name: "李軒赫",
      date: "2026-12-15",
      text: {
        miss: "一開始我跟 AI 說要做右手。結果它放在螢幕的右下角沒錯，但是它的手指是左手的手。後來我改成這樣說：現在的右手看起來像是左手。",
        commit:
          "像有些遊戲的跑酷每 10 關的一個小存檔點。\n為什麼每做好一小步就要 commit：因為如果說做壞一小個部分，就還可以再還原，像是回到上一步。",
        branch: "開分支的好處是：會更保險，如果沒開分支的話，做壞了，在正式版所有人都會看到壞掉的版本。",
        "ask-branch": "請幫我開一個新的分支，名字叫：Test-Glass，然後去做後照鏡。",
        see: "遊戲裡的後照鏡不會反射，真的後照鏡會照出會看到司機的臉和後面的史萊姆。",
        cost: "做一面真的鏡子，電腦要在鏡子後面放一個攝影機，然後重新把我背後的場景重新再畫一遍。所以畫面會從原本的 30fps 掉到 20 以下的 fps，所以看起來會卡頓。",
        choose:
          "我會選放一個攝影機（在鏡子後面再蓋一個一模一樣的房間），因為我只有兩個後照鏡，畫起來不會很卡、一直掉 fps。",
        compare: "寫成 Spec Card 的好處是需求會更清楚，AI 理解會更好，如果只說「幫我修後照鏡」，AI 會亂猜技術。",
        "card.title": "現在計程車的後照鏡要照得出後面的東西。",
        "card.now": "後照鏡只有顏色方塊，都沒有照出來後面的東西。",
        "card.want": "用攝影機技術再畫出一個場景，想要的效果：看得到後面的東西，像是史萊姆，和鏡子的場景會跟著動。",
        "card.test":
          "要確認每個畫面跟各種不同角度都看得到鏡子照出來的東西，手機跟電腦都要測試過一遍，如果是效能比較差的裝置，要有其他的替代方案。",
        "card.keep": "遊戲不能變卡。",
        "agents.a1": "用電腦看會不會有錯誤。",
        "agents.a2": "用手機看會不會有錯誤。",
        "agents.a3": "看有沒有把其他的東西弄壞和效能的問題。",
        self: "因為小幫手只會去測試我跟他說的，只有我自己才知道遊戲實際上體驗有沒有問題。",
        essay:
          "這次上課，我學到了很多種的做鏡子的各種技術。下次和 AI 一起做遊戲時，我會多善用 Spec Card，再請 AI 開分支、寫程式和測試，像是 commit（存檔），如果改錯了，那就可以改回去。還有，在做遊戲的時候，最好玩的時候是在跟 AI 寫需求，就像是許願一樣，基本不知道是如何做出來的，就是很期待。我覺得最有趣的是：在上課有時候會遇到不會的部分，但是老師告訴怎麼弄了之後，學會了之後就很開心，比如同步技術，像是機器同步、直播同步、玩家任務同步，還有鏡子反射的技術，be like 在鏡子後面放一個攝影機，然後玩家就可以看到身後的東西。AI 這個東西有沒有幫助我學習呢？我覺得是可以讓我們有在 use AI 的人呢，可以學習到更多的東西。學程式最重要的從來不是有沒有成品，而是有沒有學起來，和有沒有理解 AI 在寫的東西和步驟。形容也很重要（像我形容不是很好 o_o），然後看了鏡子的影片介紹，才知道原來這麼難做，這些技術都好神奇。",
      },
      picks: {
        steps: [3, 7, 2, 6, 1, 5, 4],
        roles: ["我", "AI", "一起", "我", "我", "AI"],
        words: ["C", "A", "D", "B"],
        tricks: ["C", "A", "D", "B"],
      },
      checks: ["差不多", "我會了", "差不多", "我會了", "我會了"],
    },
  },
];

export const reflectSlugs = reflections.map((r) => r.slug);
export const getReflect = (slug: string, lang: Lang) => translate(reflections, lang).find((r) => r.slug === slug);

/** 計算機概論與 C 語言：每一課一張，題目一樣（課程內容在教學系統裡） */
const lessonSheet: Omit<Reflect, "slug" | "title" | "storageKey"> = {
  lesson: "計算機概論與 C 語言基礎",
  topics: [],
  intro: "上完一課就寫一張。用自己的話寫，不用抄課本。",
  levels: LEVELS,
  parts: [
    {
      id: "learn",
      no: "壹",
      title: "這一課學了什麼",
      items: [
        { kind: "text", id: "topic", q: "這一課的主題是什麼？", starters: ["這一課在講"], lines: 1 },
        {
          kind: "text",
          id: "own-words",
          q: "選一個新學到的東西，用自己的話解釋給沒學過的人聽。",
          hint: "可以打比方，例如「變數很像一個貼了名字的盒子」。",
          starters: ["它很像", "它可以用來"],
          lines: 3,
        },
      ],
    },
    {
      id: "code",
      no: "貳",
      title: "動手寫",
      items: [
        { kind: "text", id: "program", q: "這一課寫了什麼程式？把最重要的幾行抄下來。", lines: 5 },
        {
          kind: "text",
          id: "bug",
          q: "有沒有出現錯誤？錯誤訊息說什麼？你怎麼改好的？",
          hint: "先自己想可能的原因，再去問老師或 AI。",
          starters: ["錯誤訊息說", "我改了"],
          lines: 3,
        },
      ],
    },
    {
      id: "check",
      no: "參",
      title: "給自己打個勾",
      checks: ["我能用自己的話說出這一課的重點", "我能不看範例，自己寫出這一課的程式", "程式出錯時，我會先看錯誤訊息"],
    },
    {
      id: "essay",
      no: "肆",
      title: "寫心得",
      items: [
        {
          kind: "text",
          id: "essay",
          q: "這一課的心得",
          starters: ["這一課我學到了", "我還想知道"],
          lines: 5,
        },
      ],
    },
  ],
};

export const lessonNumbers = Array.from({ length: C_LESSONS }, (_, i) => String(i + 1));
export const getLesson = (n: string, lang: Lang): Reflect => ({
  ...translate(lessonSheet, lang),
  slug: n,
  title: lang === "en" ? `Lesson ${n} worksheet` : `課程 ${n} 學習單`,
  storageKey: `reflect.c.${n}.v1`,
});
