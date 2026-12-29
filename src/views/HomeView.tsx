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

/** 首頁：由上到下排好各個區塊，順序和選單一樣。每個區塊的內容、欄位和畫面都在 src/blocks/home/ */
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
      <About content={about.content(lang)} lang={lang} />

      {/* ───────── 作品 ───────── */}
      <section id="works" className={section.section}>
        <div className="container">
          <SectionHead
            title={t("作品", "Work")}
            lead={t(
              "點進去可以看介紹、製作過程和學習單，有的能直接玩。",
              "Open one to read about it, see how it was made and find its worksheet. Some can be played right away.",
            )}
          />
          <div className={section.workList}>
            {works.map((w) => (
              <WorkEntry
                key={w.slug}
                work={workCard(w)}
                content={{ genre: w.genre, summary: w.summary }}
                lang={lang}
              />
            ))}
          </div>
          <MoreWorks content={more.content(lang)} lang={lang} />
        </div>
      </section>

      <Making content={making.content(lang)} />

      {/* ───────── 學習成果 ───────── */}
      <section id="learning" className={section.section}>
        <div className="container">
          <SectionHead
            title={t("學習成果", "What I've learned")}
            lead={t("分成程式和心理學兩門課。", "Two courses: programming and psychology.")}
            action={
              <Link href={localize(lang, "/learning/")} className={section.button}>
                {t("看完整的學習報告", "Read the full learning report")}
              </Link>
            }
          />

          <div className={`split ${section.course}`}>
            <h3 className={section.courseName}>{t("程式課程", "Programming")}</h3>
            <div>
              <h4 className={section.unit}>{t("AI 協作開發", "Building with AI")}</h4>
              <Skills content={skills.content(lang)} />
              <h4 id="c" className={section.unit}>
                {t("計算機概論與 C 語言基礎", "Introduction to computers and C basics")}
              </h4>
              <CCourse content={cCourse.content(lang)} lang={lang} tutor={TUTOR_URL} lessons={lessonNumbers} />
            </div>
          </div>

          <div id="psychology" className={`split ${section.course}`}>
            <h3 className={section.courseName}>{t("心理學課程", "Psychology")}</h3>
            <Psychology />
          </div>
        </div>
      </section>

      <Future content={future.content(lang)} lang={lang} statusLabel={translate(STATUS, lang)} />
    </>
  );
}
