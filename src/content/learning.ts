import type { Lang } from "@/lib/i18n";

/** 首頁「學習成果」的課程內容 */

/** AI 協作開發：整體學習內容 */
const aiTopicsZh = [
  { name: "VS Code", body: "寫程式、看程式的編輯器" },
  { name: "瀏覽器代理", body: "請 AI 自己開瀏覽器測試遊戲" },
  { name: "Git 版本控制", body: "存檔、開分支，改壞了可以回來" },
  { name: "提示詞工程", body: "用 Spec Card 把需求說清楚" },
  { name: "GitHub 基礎操作", body: "把程式放上網，和 AI 一起改" },
  { name: "Claude 協作體驗", body: "描述想法、試玩、再請它修改" },
  { name: "遊戲背後原理", body: "例如鏡子怎麼渲染、用教學模式拆解遊戲" },
];
const aiTopicsEn: typeof aiTopicsZh = [
  { name: "VS Code", body: "The editor for writing and reading code" },
  { name: "Browser agents", body: "AI that opens a browser and tests the game" },
  { name: "Git version control", body: "Save points and branches, so mistakes can be undone" },
  { name: "Prompt engineering", body: "Using a Spec Card to say exactly what I want" },
  { name: "GitHub basics", body: "Putting code online and changing it with AI" },
  { name: "Working with Claude", body: "Describe an idea, play it, ask for changes" },
  { name: "How games work", body: "Such as mirror rendering, and taking games apart in teaching mode" },
];
export const getAiTopics = (lang: Lang) => (lang === "en" ? aiTopicsEn : aiTopicsZh);

/** 計算機概論與 C 語言 */
export const TUTOR_URL = "https://mingchen.dev/tutor";
/** 有幾堂課的學習單：上到新的一課就把數字加一，頁面會自動多一張 */
export const C_LESSONS = 4;

/** 心理學課程的四個單元。id 要和後台（cms/seed/seed.json）文章的「單元」選項一致 */
const psychologyZh = [
  { id: "self", title: "認識自己", sub: "心理與情緒的基礎" },
  { id: "inner", title: "理解內在", sub: "情緒與心理運作" },
  { id: "others", title: "理解他人", sub: "人際關係與心理互動" },
  { id: "wisdom", title: "生活智慧", sub: "佛學與自我整合" },
];
const psychologyEn: typeof psychologyZh = [
  { id: "self", title: "Knowing myself", sub: "The basics of mind and emotion" },
  { id: "inner", title: "Understanding what's inside", sub: "How emotions and the mind work" },
  { id: "others", title: "Understanding others", sub: "Relationships and how people affect each other" },
  { id: "wisdom", title: "Wisdom for living", sub: "Buddhist thought and bringing it all together" },
];
export const getPsychology = (lang: Lang) => (lang === "en" ? psychologyEn : psychologyZh);
