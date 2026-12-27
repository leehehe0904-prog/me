import type { Lang } from "@/lib/i18n";

const shared = { age: 11, github: "https://github.com/leehehe0904-prog" };

const zh = {
  ...shared,
  name: "李軒赫",
  shortName: "軒赫",
  siteTitle: "作品集",
  description: "李軒赫，11 歲，自學生。和 AI 一起做遊戲，也在學 C 語言和心理學。這裡收錄他的四款作品和學習成果。",
  /** 關於我：照軒赫自己寫的放上來，只補標點、改錯字 */
  about: [
    "大家好，我是「軒赫」，現在 11 歲，最喜歡的運動是合籃。現在是自學生，每天待在家裡學習，每天會規劃學習時間和每日要達成的目標，讓自己有自律的生活。",
    "關於我在學什麼：程式課程學習如何製作網站，一開始先給 AI 想法（Spec Card），讓它去製作大部分的遊戲內容，然後現在開始學習 C 語言，有用過 C 語言做過一個小計算機。",
    "對於用 AI 學習的想法：AI 很方便，但是自己可以做到的事情還是自己做。學習這方面很有幫助，比如說該如何組裝電腦。",
    "還有另外學習心理學課程，主要內容是學習如何理解人的想法，像是看懂別人的表情和心情，就可以更好的理解別人的想法。",
  ],
  card: [
    ["年齡", "11 歲"],
    ["身分", "自學生"],
    ["運動", "合籃"],
    ["正在學", "網站與遊戲製作、C 語言、心理學"],
  ],
};

const en: typeof zh = {
  ...shared,
  name: "Hsuan-He Lee",
  shortName: "Hsuan-He",
  siteTitle: "Portfolio",
  description:
    "Hsuan-He Lee is an 11-year-old homeschooler who makes games with AI and is learning C and psychology. Here are his four games and what he has learned.",
  about: [
    "Hi, I'm Hsuan-He. I'm 11, and my favorite sport is 合籃 (hé lán). I'm homeschooled, so I study at home every day. Each day I plan my study time and set goals to reach, so I can live a self-disciplined life.",
    "What I'm learning: in my programming course I learn how to make websites. At first I gave AI my ideas (a Spec Card) and let it build most of the game. Now I've started learning C, and I've used it to make a small calculator.",
    "What I think about learning with AI: AI is convenient, but I should still do the things I can do myself. It helps a lot with learning, for example how to put a computer together.",
    "I also take a psychology course. It's mostly about understanding what people think. If I can read someone's expression and mood, I can understand their thoughts better.",
  ],
  card: [
    ["Age", "11"],
    ["School", "Homeschooled"],
    ["Sport", "合籃 (hé lán)"],
    ["Learning", "Websites and games, C, psychology"],
  ],
};

export const getProfile = (lang: Lang) => (lang === "en" ? en : zh);

type Milestone = { date: string; title: string; body: string };

/** 學習歷程：日期都來自 Git 紀錄 */
const journeyZh: Milestone[] = [
  {
    date: "2026.10.11",
    title: "第一個網站",
    body: "用 HTML、CSS、JavaScript 寫出自我介紹網頁，還在裡面放了一個小遊戲〈太空接星星〉。",
  },
  {
    date: "2026.10.18",
    title: "方塊鬥技場",
    body: "第一款對戰遊戲。同一天改了三個版本：先做出對打，再加上手槍，最後改成滑鼠開槍、近戰與衝刺。",
  },
  {
    date: "2026.10.25",
    title: "等天光 · 第七暝",
    body: "第一款 3D 遊戲，和 AI 一起做。從灰色方塊搭的場景開始，陸續加入多樓層醫院、各種活屍和多人連線。",
  },
  { date: "2026.11.01", title: "整合個人網站", body: "把自己做的遊戲嵌進網站，讓大家打開網頁就能直接玩。" },
  {
    date: "2026.11.08",
    title: "史萊姆捏捏工坊",
    body: "第二款 3D 遊戲：開放世界、解謎、經營與直播，還支援手機操作。",
  },
];

const journeyEn: Milestone[] = [
  {
    date: "2026.10.11",
    title: "First website",
    body: "A self-introduction page in HTML, CSS and JavaScript, with a small game inside it: Star Catcher.",
  },
  {
    date: "2026.10.18",
    title: "Block Arena",
    body: "My first fighting game, with three versions in one day: basic fighting, then a pistol, then mouse shooting, melee and dashing.",
  },
  {
    date: "2026.10.25",
    title: "Till Daybreak: The Seventh Night",
    body: "My first 3D game, made with AI. It began as grey boxes, then gained a multi-floor hospital, many kinds of zombies and multiplayer.",
  },
  {
    date: "2026.11.01",
    title: "Everything on one site",
    body: "I embedded my games in my website so anyone can open the page and play.",
  },
  {
    date: "2026.11.08",
    title: "Squish Lab",
    body: "My second 3D game: an open world with puzzles, a shop to run and live streams. It works on phones too.",
  },
];
export const getJourney = (lang: Lang) => (lang === "en" ? journeyEn : journeyZh);

/** 工具箱：每一項都附上在哪個作品用過 */
const toolboxZh = [
  { name: "HTML", usedIn: "每一個網頁與遊戲的骨架" },
  { name: "CSS", usedIn: "版面、動畫與遊戲介面" },
  { name: "JavaScript", usedIn: "所有遊戲的規則與互動" },
  { name: "Canvas 2D", usedIn: "方塊鬥技場、太空接星星" },
  { name: "Three.js", usedIn: "等天光、史萊姆捏捏工坊的 3D 世界" },
  { name: "Web Audio", usedIn: "即時合成的音效與配樂" },
  { name: "多人連線", usedIn: "WebSocket、PeerJS 點對點" },
  { name: "Git / GitHub", usedIn: "版本紀錄與網站部署" },
];
const toolboxEn: typeof toolboxZh = [
  { name: "HTML", usedIn: "The skeleton of every page and game" },
  { name: "CSS", usedIn: "Layout, animation and game menus" },
  { name: "JavaScript", usedIn: "Rules and interaction in every game" },
  { name: "Canvas 2D", usedIn: "Block Arena, Star Catcher" },
  { name: "Three.js", usedIn: "The 3D worlds of Till Daybreak and Squish Lab" },
  { name: "Web Audio", usedIn: "Sound effects and music made in real time" },
  { name: "Multiplayer", usedIn: "WebSocket, and PeerJS peer to peer" },
  { name: "Git / GitHub", usedIn: "Version history and publishing the site" },
];
export const getToolbox = (lang: Lang) => (lang === "en" ? toolboxEn : toolboxZh);
