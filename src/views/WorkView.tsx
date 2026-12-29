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
import page from "@/components/page.module.css";
import PageToc from "@/components/PageToc";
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
  // 能在本站玩的，遊戲直接放在最上面；其他的放封面
  const Game = { arena: ArenaEmbed, stars: StarCatcher }[slug];
  const parts = [
    { id: "about", label: t("遊戲簡介", "About the game") },
    { id: "making", label: t("製作過程", "How it was made") },
    { id: "learned", label: t("學習到什麼", "What I learned") },
    ...(sheet ? [{ id: "reflect", label: t("學習單", "Worksheet") }] : []),
  ];

  return (
    <article className={page.page} style={{ "--tone": work.tone } as React.CSSProperties}>
      <WorkHead work={workCard(work)} content={content} lang={lang} />

      {Game ? (
        <section id="play-here" className={styles.playHere}>
          <div className="container">
            <h2 className="visually-hidden">{t("現在就玩", "Play now")}</h2>
            <Game />
          </div>
        </section>
      ) : (
        <div className="container">
          <figure className={styles.cover}>
            <Image
              src={work.cover.src}
              alt={work.cover.alt}
              placeholder="blur"
              priority
              sizes="(max-width: 1240px) 100vw, 1240px"
            />
          </figure>
        </div>
      )}

      <div className={`container split ${styles.layout}`}>
        <PageToc parts={parts} />

        <div className={styles.body}>
          <section id="about" className={page.part}>
            <h2 className={page.partTitle}>{t("遊戲簡介", "About the game")}</h2>
            <WorkAbout slug={slug} content={content} shots={workShots(work)} lang={lang} />
          </section>

          <section id="making" className={page.part}>
            <h2 className={page.partTitle}>{t("製作過程", "How it was made")}</h2>
            <WorkProcess slug={slug} content={content} />

            {work.teaching ? (
              <>
                <h3 id="teaching" className={page.subhead}>
                  {t("怎麼教的", "How it was taught")}
                </h3>
                <div className={styles.teach}>
                  <header className={styles.teachHead}>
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
                      <li key={s.title} className={styles.step} data-shots={s.shots?.length ?? 0}>
                        <div className={styles.stepText}>
                          <p className={styles.stepNo}>{t(`第 ${n + 1} 步`, `Step ${n + 1}`)}</p>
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
              </>
            ) : null}
          </section>

          <section id="learned" className={page.part}>
            <h2 className={page.partTitle}>{t("學習到什麼", "What I learned")}</h2>
            <WorkLearned slug={slug} content={content} />
          </section>

          {sheet ? (
            <section id="reflect" className={page.part}>
              <h2 className={page.partTitle}>{t("學習單", "Worksheet")}</h2>
              <Link href={localize(lang, `/works/${work.slug}/reflect/`)} className={styles.reflect}>
                <span className={styles.reflectTitle}>
                  {sheet.title} <span aria-hidden="true">→</span>
                </span>
                <span>{sheet.topics.join(t("、", ", "))}</span>
                <span>
                  <WhenFilled
                    id={sheetId(sheet)}
                    initial={!!sheet.answers}
                    yes={t("已經寫好了，看軒赫自己寫的答案。", "Finished. Read Hsuan-He's own answers.")}
                    no={t("還沒寫。可以先看題目，寫好以後答案會出現在這裡。", "Not written yet. See the questions first; the answers will appear here once they are done.")}
                  />
                </span>
              </Link>
            </section>
          ) : null}
        </div>
      </div>

      <nav className="container" aria-label={t("其他作品", "Other games")}>
        <div className={styles.pager}>
          <Link href={localize(lang, `/works/${prev.slug}/`)} className={styles.pagerLink}>
            <span className={styles.pagerDir}>{t("← 上一款", "← Previous")}</span>
            <span className={styles.pagerTitle}>{prev.title}</span>
          </Link>
          <Link href={localize(lang, `/works/${next.slug}/`)} className={`${styles.pagerLink} ${styles.pagerNext}`}>
            <span className={styles.pagerDir}>{t("下一款 →", "Next →")}</span>
            <span className={styles.pagerTitle}>{next.title}</span>
          </Link>
        </div>
      </nav>
    </article>
  );
}
