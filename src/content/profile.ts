import type { Lang } from "@/lib/i18n";

const shared = { age: 11, github: "https://github.com/leehehe0904-prog" };

const zh = {
  ...shared,
  name: "李軒赫",
  shortName: "軒赫",
  siteTitle: "學習歷程",
  description: "李軒赫，11 歲，自學生。這裡記錄他在程式課和心理學課學到的東西，也收錄他做的作品。",
  /** 關於我：軒赫自己寫的內容，2026-12-29 潤飾過語句，意思不變 */
  about: {
    lead: "大家好，我是軒赫，今年 11 歲，最喜歡的運動是合籃。我是自學生，每天在家學習，會自己規劃時間、訂下當天要達成的目標，讓生活過得自律。",
    topics: [
      {
        title: "程式課",
        body: "我在程式課學習怎麼製作網站。一開始，我把想法寫成 Spec Card 交給 AI，讓它做出遊戲的大部分內容；現在我開始學 C 語言，已經用它做出一個小計算機。",
      },
      {
        title: "我怎麼用 AI",
        body: "我覺得 AI 很方便，對學習也很有幫助，像是了解電腦該怎麼組裝。不過，自己做得到的事，我還是會自己做。",
      },
      {
        title: "心理學課",
        body: "我也在上心理學課，學習怎麼理解別人的想法。看懂一個人的表情和心情，就更能明白對方在想什麼。",
      },
    ],
    card: [
      { label: "年齡", value: "11 歲" },
      { label: "身分", value: "自學生" },
      { label: "運動", value: "合籃" },
      { label: "正在學", value: "網站與遊戲製作、C 語言、心理學" },
    ],
  },
};

const en: typeof zh = {
  ...shared,
  name: "Hsuan-He Lee",
  shortName: "Hsuan-He",
  siteTitle: "Learning journey",
  description:
    "Hsuan-He Lee is an 11-year-old homeschooler. This site records what he learns in his programming and psychology courses, along with the things he has made.",
  about: {
    lead: "Hi, I'm Hsuan-He. I'm 11, and my favorite sport is 合籃 (hé lán). I'm homeschooled and study at home every day. I plan my own time and set goals for the day, so that I live a self-disciplined life.",
    topics: [
      {
        title: "Programming class",
        body: "In my programming course I'm learning how to make websites. At first I wrote my ideas on a Spec Card, gave it to AI, and let it build most of the game. Now I've started learning C, and I've already used it to make a small calculator.",
      },
      {
        title: "How I use AI",
        body: "I think AI is convenient, and it helps a lot with learning, for example how to put a computer together. Still, when I can do something myself, I do it myself.",
      },
      {
        title: "Psychology class",
        body: "I also take a psychology course, where I'm learning to understand what other people think. When I can read someone's expression and mood, I understand better what is on their mind.",
      },
    ],
    card: [
      { label: "Age", value: "11" },
      { label: "School", value: "Homeschooled" },
      { label: "Sport", value: "合籃 (hé lán)" },
      { label: "Learning", value: "Websites and games, C, psychology" },
    ],
  },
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
