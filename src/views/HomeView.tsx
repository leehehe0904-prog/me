import Image from "next/image";
import Link from "next/link";
import IntroAnimation from "@/components/IntroAnimation";
import Psychology from "@/components/Psychology";
import Seal from "@/components/Seal";
import SectionHead from "@/components/SectionHead";
import WorkEntry from "@/components/WorkEntry";
import { getAiTopics, TUTOR_URL } from "@/content/learning";
import { getProfile } from "@/content/profile";
import { lessonNumbers } from "@/content/reflect";
import { getReport } from "@/content/report";
import { getWorks } from "@/content/works";
import { localize, translator, type Lang } from "@/lib/i18n";
import styles from "./home.module.css";

const delay = (s: number) => ({ "--reveal-delay": `${s}s` }) as React.CSSProperties;

export default function HomeView({ lang }: { lang: Lang }) {
  const t = translator(lang);
  const profile = getProfile(lang);
  const works = getWorks(lang);
  const { ownGoals, nextGoals, statusLabel } = getReport(lang);
  const dream = ownGoals[ownGoals.length - 1];
  const photos = ["zombie", "slime", "arena"].map((s) => works.find((w) => w.slug === s)!);
  const shotClass = [styles.shotA, styles.shotB, styles.shotC];

  return (
    <>
      {/* ───────── 開場 ───────── */}
      <section className={styles.hero} data-lang={lang}>
        <div className={`container ${styles.heroGrid}`}>
          <div>
            <h1 className={styles.heroName} data-reveal>
              {profile.name}
            </h1>
            <p className={styles.heroLine} data-reveal style={delay(0.05)}>
              {t("十一歲的自學生，", "Eleven, homeschooled,")}
              <br />
              {t("正在把點子做成", "and turning ideas into ")}
              <em>{t("遊戲", "games")}</em>
              {t("。", ".")}
            </p>
            <div className={styles.heroActions} data-reveal style={delay(0.1)}>
              <Link href={localize(lang, "/#works")} className={styles.btnPrimary}>
                {t("看作品", "See the games")} <span aria-hidden="true">↓</span>
              </Link>
              <Link href={localize(lang, "/#about")} className={styles.btnText}>
                {t("認識我", "About me")}
              </Link>
            </div>
          </div>

          <div className={styles.heroArt} aria-hidden="true">
            {photos.map((w, i) => (
              <figure key={w.slug} className={`${styles.shot} ${shotClass[i]}`}>
                <Image
                  src={w.cover.src}
                  alt=""
                  placeholder="blur"
                  priority={i === 0}
                  sizes="(max-width: 900px) 80vw, 520px"
                />
                <figcaption>{w.title}</figcaption>
              </figure>
            ))}
            <span className={styles.stamp}>
              <Seal size={84} />
            </span>
          </div>
        </div>
      </section>

      {/* ───────── 關於我 ───────── */}
      <section id="about" className={styles.section}>
        <div className="container">
          <SectionHead title={t("關於我", "About me")} />
          <div className={styles.aboutGrid}>
            <aside className={styles.card} data-reveal>
              <div className={styles.cardTop}>
                <Seal size={56} />
                <p className={styles.cardName}>{profile.name}</p>
              </div>
              <dl className={styles.cardList}>
                {profile.card.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </aside>
            <div className={styles.aboutText}>
              {profile.about.map((p, i) => (
                <p key={p} className={i === 0 ? styles.lead : undefined} data-reveal>
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 動畫自我介紹 ───────── */}
      <section id="intro" className={`${styles.section} ${styles.sunken}`}>
        <div className="container">
          <SectionHead
            title={t("我怎麼做遊戲", "How I make a game")}
            lead={t("把想法打給 AI，等它寫出來，再走進去玩。", "I type an idea to AI, wait while it builds, then step inside and play.")}
          />
          <IntroAnimation />
        </div>
      </section>

      {/* ───────── 學習成果 ───────── */}
      <section id="learning" className={styles.section}>
        <div className="container">
          <SectionHead
            title={t("學習成果", "What I've learned")}
            lead={t("分成程式和心理學兩門課。", "Two courses: programming and psychology.")}
          />

          <h3 className={styles.course}>{t("程式課程", "Programming")}</h3>

          <h4 className={styles.unit}>{t("AI 協作開發", "Building with AI")}</h4>
          <dl className={styles.topics} data-reveal>
            {getAiTopics(lang).map((x) => (
              <div key={x.name}>
                <dt>{x.name}</dt>
                <dd>{x.body}</dd>
              </div>
            ))}
          </dl>

          <div id="works" className={styles.workList}>
            {works.map((w, i) => (
              <WorkEntry key={w.slug} work={w} lang={lang} flip={i % 2 === 1} />
            ))}
          </div>

          <h4 id="c" className={styles.unit}>
            {t("計算機概論與 C 語言基礎", "Introduction to computers and C basics")}
          </h4>
          <div className={styles.cCourse} data-reveal>
            <div>
              <p>
                {t(
                  "先認識電腦是怎麼運作的，再學 C 語言的基礎，一課一課往上加。每一課在教學系統上看教材、做練習，上完寫一張學習單。已經用 C 語言做過一個小計算機。",
                  "First how computers work, then the basics of C, one lesson at a time. Each lesson is read and practised in the online tutor, and ends with a worksheet. So far I've used C to make a small calculator.",
                )}
              </p>
              <a href={TUTOR_URL} target="_blank" rel="noopener noreferrer" className={styles.textLink}>
                {t("打開教學系統", "Open the tutor")} <span aria-hidden="true">↗</span>
              </a>
              <p className={styles.small}>{t("需要用 Google 帳號登入", "Needs a Google account to sign in")}</p>
            </div>
            <ul className={styles.lessons}>
              {lessonNumbers.map((n) => (
                <li key={n}>
                  <Link href={localize(lang, `/learning/c/${n}/`)}>
                    {t(`課程 ${n} 學習單`, `Lesson ${n} worksheet`)} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <h3 id="psychology" className={styles.course}>
            {t("心理學課程", "Psychology")}
          </h3>
          <Psychology />

          <p className={styles.reportLine}>
            <Link href={localize(lang, "/learning/")} className={styles.textLink}>
              {t("閱讀 2026 秋季的完整學習報告", "Read the full learning report for autumn 2026")}{" "}
              <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </section>

      {/* ───────── 未來規劃 ───────── */}
      <section id="future" className={`${styles.section} ${styles.sunken}`}>
        <div className="container">
          <SectionHead title={t("未來規劃", "What's next")} />
          <p className={styles.dream} data-reveal>
            {dream.when}
            {t("，", ", ")}
            {t(dream.goal, "I want to become a great engineer and change the world")}
            {t("。", ".")}
          </p>
          <ul className={styles.goals}>
            {nextGoals.map((g) => (
              <li key={g.goal} data-reveal>
                <div>
                  <h3>{g.goal}</h3>
                  <p>{g.note}</p>
                </div>
                <span data-status={g.status}>{statusLabel[g.status]}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
