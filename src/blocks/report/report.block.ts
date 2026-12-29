import { getJourney, getProfile, getToolbox } from "@/content/profile";
import { getReport, STATUS, type Status } from "@/content/report";
import { translator, type Lang } from "@/lib/i18n";
import { defineBlock } from "../define";

/**
 * 學習報告裡由軒赫自己寫的部分。課程目標、教學方式、評量方式、各科概念、下一階段課程、
 * 老師與家長的觀察由老師負責，留在 src/content/report.ts。
 */
const group = "學習報告";

export type Cover = { summary: string; student: string; term: string; from: string; to: string; updated: string };
export const cover = defineBlock<Cover>({
  id: "report.cover",
  title: "封面",
  group,
  path: "/learning/",
  fields: {
    summary: { kind: "text", label: "這份報告的說明" },
    student: { kind: "line", label: "學生" },
    term: { kind: "line", label: "學期" },
    from: { kind: "line", label: "開始日期" },
    to: { kind: "line", label: "結束日期" },
    updated: { kind: "line", label: "最後更新" },
  },
  content: (lang) => {
    const t = translator(lang);
    const { name, age } = getProfile(lang);
    const { term, from, to, updated } = getReport(lang).report;
    return {
      summary: t(
        "依照自學學習報告的五個面向整理。這一階段的作品大多是和 AI 一起做的，所以這份紀錄也老實寫下：哪些已經懂了，哪些還在學。",
        "Organised into the five parts of a homeschool learning report. Most of this season's games were made with AI, so this record is honest about what I understand and what I am still learning.",
      ),
      student: t(`${name}（${age} 歲）`, `${name} (age ${age})`),
      term,
      from,
      to,
      updated,
    };
  },
});

export type OwnGoals = { goals: { goal: string; when: string; status: Status; note: string }[] };
export const ownGoals = defineBlock<OwnGoals>({
  id: "report.goals",
  title: "自己訂的目標",
  group,
  path: "/learning/#goals",
  fields: {
    goals: {
      kind: "list",
      label: "目標",
      item: "目標",
      fields: {
        goal: { kind: "line", label: "目標" },
        when: { kind: "line", label: "什麼時候", hint: "例如：長大以後" },
        status: { kind: "choice", label: "進度", options: STATUS },
        note: { kind: "line", label: "說明", optional: true },
      },
    },
  },
  content: (lang) => ({ goals: getReport(lang).ownGoals }),
});

export type Weeks = { weeks: { date: string; title: string; body: string; concepts: string[] }[] };
export const weeks = defineBlock<Weeks>({
  id: "report.weeks",
  title: "課程進度",
  group,
  path: "/learning/#course",
  fields: {
    weeks: {
      kind: "list",
      label: "每一週做了什麼",
      item: "週",
      fields: {
        title: { kind: "line", label: "標題" },
        date: { kind: "line", label: "日期", hint: "例如：2026.11.08" },
        body: { kind: "text", label: "做了什麼" },
        concepts: { kind: "lines", label: "接觸到的概念", hint: "一行一項", optional: true },
      },
    },
  },
  content: (lang) => {
    const { weekly } = getReport(lang);
    return { weeks: getJourney(lang).map((j) => ({ ...j, concepts: weekly[j.date] ?? [] })) };
  },
});

export type Tools = { tools: { name: string; usedIn: string }[] };
export const tools = defineBlock<Tools>({
  id: "report.tools",
  title: "用到的工具",
  group,
  path: "/learning/#course",
  fields: {
    tools: {
      kind: "list",
      label: "工具",
      item: "工具",
      fields: {
        name: { kind: "line", label: "名稱" },
        usedIn: { kind: "line", label: "用在哪裡" },
      },
    },
  },
  content: (lang) => ({ tools: getToolbox(lang) }),
});

export type Level = { can: string[]; practicing: string[] };
export const level = defineBlock<Level>({
  id: "report.level",
  title: "目前的程度",
  group,
  path: "/learning/#results",
  fields: {
    can: { kind: "lines", label: "做得到", hint: "一行一項，老實寫就好" },
    practicing: { kind: "lines", label: "還在練習", hint: "一行一項" },
  },
  content: (lang) => getReport(lang).level,
});

export type Honors = { honors: { title: string; date: string; note: string }[] };
/** 空的時候頁面不會顯示這一塊 */
export const honors = defineBlock<Honors>({
  id: "report.honors",
  title: "獲獎與參賽",
  group,
  path: "/learning/#results",
  fields: {
    honors: {
      kind: "list",
      label: "紀錄",
      item: "紀錄",
      optional: true,
      fields: {
        title: { kind: "line", label: "名稱" },
        date: { kind: "line", label: "日期" },
        note: { kind: "line", label: "說明", optional: true },
      },
    },
  },
  content: (lang) => ({ honors: getReport(lang).honors.map((h) => ({ ...h, note: h.note ?? "" })) }),
});

export type Words = { words: { quote: string; source: string }[] };
export const words = defineBlock<Words>({
  id: "report.words",
  title: "軒赫說",
  group,
  path: "/learning/#reflection",
  fields: {
    words: {
      kind: "list",
      label: "想說的話",
      item: "一句話",
      fields: {
        quote: { kind: "text", label: "內容" },
        source: { kind: "line", label: "什麼時候、在哪裡說的", optional: true },
      },
    },
  },
  content: (lang) => ({ words: getReport(lang).studentWords }),
});

export type Challenges = {
  challenges: { title: string; example: string; problem: string; approach: string; habit: string }[];
};
export const challenges = defineBlock<Challenges>({
  id: "report.challenges",
  title: "用 AI 寫程式的困境",
  group,
  path: "/learning/#reflection",
  fields: {
    challenges: {
      kind: "list",
      label: "困境",
      item: "困境",
      fields: {
        title: { kind: "line", label: "標題" },
        example: { kind: "line", label: "例子", hint: "例如：等天光 · 2026.10.25", optional: true },
        problem: { kind: "text", label: "遇到的困境" },
        approach: { kind: "text", label: "怎麼面對" },
        habit: { kind: "line", label: "想養成的習慣" },
      },
    },
  },
  content: (lang: Lang) => ({
    challenges: getReport(lang).challenges.map((c) => ({
      ...c,
      example: c.example ? `${c.example.work} · ${c.example.date}` : "",
    })),
  }),
});

export const reportBlocks = [cover, ownGoals, weeks, tools, level, honors, words, challenges];
