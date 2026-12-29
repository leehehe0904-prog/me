import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { workBlock, workCard, workShots } from "@/blocks/work/work.block";
import styles from "@/blocks/work/work.module.css";
import WorkAbout from "@/blocks/work/WorkAbout";
import WorkHead from "@/blocks/work/WorkHead";
import WorkLearned from "@/blocks/work/WorkLearned";
import WorkProcess from "@/blocks/work/WorkProcess";
import ArenaEmbed from "@/components/ArenaEmbed";
import StarCatcher from "@/components/StarCatcher";
import WhenFilled from "@/components/WhenFilled";
import { getReflect } from "@/content/reflect";
import { getWorks } from "@/content/works";
import { localize, translator, type Lang } from "@/lib/i18n";
import { sheetId } from "@/lib/sheet";

/** 作品的詳細頁。可以在後台改的部分在 src/blocks/work/，其他（試玩、怎麼教的、學習單）留在這裡 */
export default function WorkView({ slug, lang }: { slug: string; lang: Lang }) {
  const t = translator(lang);
  const works = getWorks(lang);
  const work = works.find((w) => w.slug === slug);
  if (!work) notFound();

  const i = works.indexOf(work);
  const prev = works[(i - 1 + works.length) % works.length];
  const next = works[(i + 1) % works.length];
  const sheet = getReflect(slug, lang);
  const content = workBlock(slug).content(lang);
  const playable = work.slug === "arena" || work.slug === "stars";

  return (
    <article className={styles.page} style={{ "--tone": work.tone } as React.CSSProperties}>
      <WorkHead work={workCard(work)} content={content} lang={lang} total={works.length} />

      <div className="container">
        <figure className={styles.cover} data-reveal>
          <Image
            src={work.cover.src}
            alt={work.cover.alt}
            placeholder="blur"
            priority
            sizes="(max-width: 1240px) 100vw, 1240px"
          />
        </figure>
      </div>

      <h2 id="about" className={`container ${styles.chapter}`}>
        <span>1</span>
        {t("遊戲簡介", "About the game")}
      </h2>

      <WorkAbout slug={slug} content={content} shots={workShots(work)} lang={lang} />

      {playable ? (
        <section id="play-here" className={styles.playHere}>
          <div className="container">
            <h2 className={styles.playTitle}>{t("現在就玩", "Play now")}</h2>
            {work.slug === "arena" ? <ArenaEmbed /> : <StarCatcher />}
          </div>
        </section>
      ) : null}

      <h2 id="making" className={`container ${styles.chapter}`}>
        <span>2</span>
        {t("製作過程", "How it was made")}
      </h2>

      <WorkProcess slug={slug} content={content} lang={lang} />

      {work.teaching ? (
        <section id="teaching" className={`container ${styles.block}`}>
          <h3 className={styles.blockLabel}>{t("怎麼教的", "How it was taught")}</h3>
          <div className={styles.teach}>
            <header className={styles.teachHead} data-reveal>
              <p className={styles.teachSource}>{work.teaching.source}</p>
              <h4 className={styles.teachTitle}>{work.teaching.title}</h4>
              {work.teaching.lead.map((p, n) => (
                <p key={n} className={styles.teachLead}>
                  {p}
                </p>
              ))}
            </header>

            <ol className={styles.steps}>
              {work.teaching.steps.map((s, n) => (
                <li key={s.title} className={styles.step} data-shots={s.shots?.length ?? 0} data-reveal>
                  <div className={styles.stepText}>
                    <p className={styles.stepNo}>{t("步驟", "Step")} {String(n + 1).padStart(2, "0")}</p>
                    <h5 className={styles.stepTitle}>{s.title}</h5>
                    <p className={styles.stepBody}>{s.body}</p>
                    {s.ask ? (
                      <p className={styles.ask}>
                        <span className={styles.askTag}>{t("老師問", "Teacher asks")}</span>{t(`「${s.ask}」`, `“${s.ask}”`)}
                      </p>
                    ) : null}
                  </div>
                  {s.shots?.length ? (
                    <div className={styles.stepShots}>
                      {s.shots.map((g) => (
                        <figure key={g.alt}>
                          <Image
                            src={g.src}
                            alt={g.alt}
                            placeholder="blur"
                            sizes={s.shots!.length > 1 ? "(max-width: 900px) 100vw, 440px" : "(max-width: 900px) 100vw, 560px"}
                          />
                          {g.caption ? <figcaption>{g.caption}</figcaption> : null}
                        </figure>
                      ))}
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <h2 id="learned" className={`container ${styles.chapter}`}>
        <span>3</span>
        {t("學習到什麼", "What I learned")}
      </h2>

      <WorkLearned slug={slug} content={content} lang={lang} />

      <h2 id="reflect" className={`container ${styles.chapter}`}>
        <span>4</span>
        {t("心得（學習單）", "My thoughts (worksheet)")}
      </h2>

      {sheet ? (
        <section className={`container ${styles.block}`}>
          <h3 className={styles.blockLabel}>{t("學習單", "Worksheet")}</h3>
          <Link href={localize(lang, `/works/${work.slug}/reflect/`)} className={styles.reflect} data-reveal>
            <span className={styles.reflectKicker}><WhenFilled id={sheetId(sheet)} initial={!!sheet.answers} yes={t("已經填好", "Filled in")} no={t("還沒填", "Not filled in yet")} /></span>
            <span className={styles.reflectTitle}>
              {sheet.title} <span aria-hidden="true">→</span>
            </span>
            <span className={styles.reflectTopics}>
              {sheet.topics.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </span>
            <span className={styles.reflectNote}>
              <WhenFilled
                id={sheetId(sheet)}
                initial={!!sheet.answers}
                yes={t("軒赫自己填好的答案，直接在網頁上看，也能列印或存成 PDF。", "Hsuan-He's own answers. Read them here, print them, or save as PDF.")}
                no={t("直接在網頁上填，會自動存在這台電腦；寫完可以列印或存成 PDF。", "Fill it in on the page. It saves in this browser, and you can print it or save as PDF.")}
              />
            </span>
          </Link>
        </section>
      ) : null}

      <nav className="container" aria-label={t("其他作品", "Other games")}>
        <div className={styles.pager}>
          <Link href={localize(lang, `/works/${prev.slug}/`)} className={styles.pagerLink}>
            <span className={styles.pagerDir}>{t("← 上一個", "← Previous")}</span>
            <span className={styles.pagerTitle}>{prev.title}</span>
          </Link>
          <Link href={localize(lang, `/works/${next.slug}/`)} className={`${styles.pagerLink} ${styles.pagerNext}`}>
            <span className={styles.pagerDir}>{t("下一個 →", "Next →")}</span>
            <span className={styles.pagerTitle}>{next.title}</span>
          </Link>
        </div>
      </nav>
    </article>
  );
}
