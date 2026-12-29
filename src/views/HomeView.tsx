import Link from "next/link";
import About from "@/blocks/home/About";
import { about } from "@/blocks/home/about.block";
import CCourse from "@/blocks/home/CCourse";
import { cCourse } from "@/blocks/home/c-course.block";
import Future from "@/blocks/home/Future";
import { future } from "@/blocks/home/future.block";
import Hero from "@/blocks/home/Hero";
import { hero } from "@/blocks/home/hero.block";
import Making from "@/blocks/home/Making";
import { making } from "@/blocks/home/making.block";
import MoreWorks from "@/blocks/home/MoreWorks";
import { more } from "@/blocks/home/more.block";
import Skills from "@/blocks/home/Skills";
import { skills } from "@/blocks/home/skills.block";
import section from "@/blocks/home/section.module.css";
import { workCard } from "@/blocks/work/work.block";
import WorkEntry from "@/blocks/work/WorkEntry";
import Psychology from "@/components/Psychology";
import SectionHead from "@/components/SectionHead";
import { TUTOR_URL } from "@/content/learning";
import { getProfile } from "@/content/profile";
import { lessonNumbers } from "@/content/reflect";
import { STATUS } from "@/content/report";
import { translate } from "@/content/translate";
import { getWorks } from "@/content/works";
import { localize, translator, type Lang } from "@/lib/i18n";

/** 首頁：由上到下排好各個區塊。每個區塊的內容、欄位和畫面都在 src/blocks/home/ */
export default function HomeView({ lang }: { lang: Lang }) {
  const t = translator(lang);
  const { name } = getProfile(lang);
  const works = getWorks(lang);
  const photos = ["zombie", "slime", "arena"].map((slug) => {
    const { title, cover } = works.find((w) => w.slug === slug)!;
    return { slug, title, cover };
  });

  return (
    <>
      <Hero content={hero.content(lang)} lang={lang} name={name} photos={photos} />
      <About content={about.content(lang)} lang={lang} name={name} />
      <Making content={making.content(lang)} />

      {/* ───────── 學習成果 ───────── */}
      <section id="learning" className={section.section}>
        <div className="container">
          <SectionHead
            title={t("學習成果", "What I've learned")}
            lead={t("分成程式和心理學兩門課。", "Two courses: programming and psychology.")}
          />

          <h3 className={section.course}>{t("程式課程", "Programming")}</h3>
          <h4 className={section.unit}>{t("AI 協作開發", "Building with AI")}</h4>
          <Skills content={skills.content(lang)} />
          <div id="works" className={section.workList}>
            {works.map((w, i) => {
              const { genre, summary, tech } = w;
              return (
                <WorkEntry
                  key={w.slug}
                  work={workCard(w)}
                  content={{ genre, summary, tech }}
                  lang={lang}
                  flip={i % 2 === 1}
                />
              );
            })}
          </div>
          <MoreWorks content={more.content(lang)} lang={lang} />

          <h4 id="c" className={`${section.unit} ${section.later}`}>
            {t("計算機概論與 C 語言基礎", "Introduction to computers and C basics")}
          </h4>
          <CCourse content={cCourse.content(lang)} lang={lang} tutor={TUTOR_URL} lessons={lessonNumbers} />

          <h3 id="psychology" className={section.course}>
            {t("心理學課程", "Psychology")}
          </h3>
          <Psychology />

          <p className={section.reportLine}>
            <Link href={localize(lang, "/learning/")} className={section.textLink}>
              {t("閱讀 2026 秋季的完整學習報告", "Read the full learning report for autumn 2026")}{" "}
              <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </section>

      <Future content={future.content(lang)} lang={lang} statusLabel={translate(STATUS, lang)} />
    </>
  );
}
