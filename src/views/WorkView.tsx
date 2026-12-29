import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArenaEmbed from "@/components/ArenaEmbed";
import StarCatcher from "@/components/StarCatcher";
import WhenFilled from "@/components/WhenFilled";
import { getReflect } from "@/content/reflect";
import { getWorks } from "@/content/works";
import { localize, translator, type Lang } from "@/lib/i18n";
import { sheetId } from "@/lib/sheet";
import styles from "./work.module.css";

export default function WorkView({ slug, lang }: { slug: string; lang: Lang }) {
  const t = translator(lang);
  const works = getWorks(lang);
  const work = works.find((w) => w.slug === slug);
  if (!work) notFound();

  const i = works.indexOf(work);
  const prev = works[(i - 1 + works.length) % works.length];
  const next = works[(i + 1) % works.length];
  const sheet = getReflect(slug, lang);
  const playable = work.slug === "arena" || work.slug === "stars";

  return (
    <article className={styles.page} style={{ "--tone": work.tone } as React.CSSProperties}>
      <header className={`container ${styles.head}`}>
        <Link href={localize(lang, "/#works")} className={styles.back}>
          <span aria-hidden="true">←</span> {t("所有作品", "All games")}
        </Link>

        <div className={styles.headGrid}>
          <div data-reveal>
            <p className={styles.kicker}>
              <span className={styles.idx}>
                {work.index} / {String(works.length).padStart(2, "0")}
              </span>
              <span>{work.genre}</span>
            </p>
            <h1 className={styles.title}>
              {work.title}
              {work.subtitle ? <span className={styles.subtitle}>{work.subtitle}</span> : null}
            </h1>
            <p className={styles.summary}>{work.summary}</p>
          </div>

          <aside className={styles.metaBox} data-reveal style={{ "--reveal-delay": "0.1s" } as React.CSSProperties}>
            <dl className={styles.meta}>
              <div>
                <dt>{t("年份", "Year")}</dt>
                <dd>{work.year}</dd>
              </div>
              <div>
                <dt>{t("平台", "Platform")}</dt>
                <dd>{work.platform}</dd>
              </div>
              <div>
                <dt>{t("技術", "Built with")}</dt>
                <dd>{work.tech.join(t("、", ", "))}</dd>
              </div>
              {work.making ? (
                <div>
                  <dt>{t("製作", "Made")}</dt>
                  <dd>{work.making}</dd>
                </div>
              ) : null}
            </dl>
            {!work.play ? null : work.play.external ? (
              <>
                <a href={work.play.href} className={styles.play} target="_blank" rel="noopener noreferrer">
                  {work.play.label} <span aria-hidden="true">↗</span>
                </a>
                {work.play.note ? <p className={styles.note}>{work.play.note}</p> : null}
              </>
            ) : (
              <a href="#play-here" className={styles.play}>
                {work.play.label} <span aria-hidden="true">↓</span>
              </a>
            )}
          </aside>
        </div>
      </header>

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

      <section className={`container ${styles.block}`}>
        <h3 className={styles.blockLabel}>{t("關於這款遊戲", "What it is")}</h3>
        <div className={styles.intro}>
          {work.intro.map((p, n) => (
            <p key={n} data-reveal>
              {p}
            </p>
          ))}
        </div>
      </section>

      <section className={`container ${styles.block}`}>
        <h3 className={styles.blockLabel}>{t("亮點", "Highlights")}</h3>
        <ol className={styles.features}>
          {work.features.map((f, n) => (
            <li key={f.title} data-reveal style={{ "--reveal-delay": `${(n % 3) * 0.06}s` } as React.CSSProperties}>
              <span className={styles.fNo}>{String(n + 1).padStart(2, "0")}</span>
              <h4>{f.title}</h4>
              <p>{f.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {work.gallery.length > 0 ? (
        <section className={`container ${styles.block}`}>
          <h3 className={styles.blockLabel}>{t("畫面", "Screenshots")}</h3>
          <div className={styles.gallery} data-count={work.gallery.length}>
            {work.gallery.map((g, n) => (
              <figure key={n} data-reveal>
                <Image src={g.src} alt={g.alt} placeholder="blur" sizes="(max-width: 900px) 100vw, 620px" />
                {g.caption ? <figcaption>{g.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <section className={`container ${styles.block}`}>
        <h3 className={styles.blockLabel}>{t("操作方式", "Controls")}</h3>
        <dl className={styles.controls} data-reveal>
          {work.controls.map((c) => (
            <div key={c.keys + c.action}>
              <dt>
                {c.keys.split(" / ").map((alt, n) => (
                  <span key={alt} className={styles.keyGroup}>
                    {n > 0 ? <span className={styles.slash}>/</span> : null}
                    {/* 「W A S D」這種單一字母的組合拆成一顆一顆按鍵 */}
                    {(/^(\w )+\w$/.test(alt) ? alt.split(" ") : [alt]).map((k) => (
                      <kbd key={k}>{k}</kbd>
                    ))}
                  </span>
                ))}
              </dt>
              <dd>{c.action}</dd>
            </div>
          ))}
        </dl>
      </section>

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

      <section className={`container ${styles.block}`}>
        <h3 className={styles.blockLabel}>{t("一步一步", "Step by step")}</h3>
        <ol className={styles.process}>
          {work.process.map((p, n) => (
            <li key={p.title} data-reveal>
              <span className={styles.fNo}>{String(n + 1).padStart(2, "0")}</span>
              <div>
                <h4>{p.title}</h4>
                <p>{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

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

      <section className={`container ${styles.block}`}>
        <h3 className={styles.blockLabel}>{t("接觸到的觀念", "Ideas I met")}</h3>
        <ul className={styles.learned}>
          {work.learned.map((l) => (
            <li key={l} data-reveal>
              {l}
            </li>
          ))}
        </ul>
      </section>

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
