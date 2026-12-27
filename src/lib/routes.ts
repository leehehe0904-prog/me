import type { Metadata } from "next";
import { getLesson, getReflect } from "@/content/reflect";
import { getProfile } from "@/content/profile";
import { getReport } from "@/content/report";
import { getWork } from "@/content/works";
import { alternates, translator, type Lang } from "./i18n";

/** 每一頁的標題與說明，中英文路由共用 */
export function homeMeta(lang: Lang): Metadata {
  return { alternates: alternates(lang, "/") };
}
export function workMeta(slug: string, lang: Lang): Metadata {
  const w = getWork(slug, lang);
  return w ? { title: w.title, description: w.summary, alternates: alternates(lang, `/works/${slug}/`) } : {};
}
export function reflectMeta(slug: string, lang: Lang): Metadata {
  const s = getReflect(slug, lang);
  return s ? { title: s.title, description: s.lesson, alternates: alternates(lang, `/works/${slug}/reflect/`) } : {};
}
export function lessonMeta(n: string, lang: Lang): Metadata {
  const s = getLesson(n, lang);
  return { title: s.title, description: s.lesson, alternates: alternates(lang, `/learning/c/${n}/`) };
}
export function learningMeta(lang: Lang): Metadata {
  const t = translator(lang);
  const { report } = getReport(lang);
  const { name } = getProfile(lang);
  return {
    title: t("學習報告", "Learning report"),
    description: t(
      `${name}${report.term}的學習報告：學習目標、課程與教學、學習成果、心得與挑戰、未來展望。`,
      `${name}'s learning report for ${report.term}: goals, course, results, reflections and what comes next.`,
    ),
    alternates: alternates(lang, "/learning/"),
  };
}
export function articlesMeta(lang: Lang): Metadata {
  return { title: translator(lang)("心理學課程文章", "Psychology articles"), alternates: alternates(lang, "/articles/") };
}
