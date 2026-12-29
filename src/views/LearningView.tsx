import Link from "next/link";
import type { ReactNode } from "react";
import { future } from "@/blocks/home/future.block";
import Challenges from "@/blocks/report/Challenges";
import Honors from "@/blocks/report/Honors";
import Level from "@/blocks/report/Level";
import NextGoals from "@/blocks/report/NextGoals";
import OwnGoals from "@/blocks/report/OwnGoals";
import { challenges, cover, honors, level, ownGoals, tools, weeks, words } from "@/blocks/report/report.block";
import styles from "@/blocks/report/report.module.css";
import ReportHead from "@/blocks/report/ReportHead";
import Tools from "@/blocks/report/Tools";
import Weeks, { WeekCount } from "@/blocks/report/Weeks";
import Words from "@/blocks/report/Words";
import { BlockText } from "@/blocks/useBlock";
import { delay, pad, workBlockId } from "@/blocks/util";
import ReportToc from "@/components/ReportToc";
import { getReport, type Status } from "@/content/report";
import { getWorks } from "@/content/works";
import { localize, translator, type Lang } from "@/lib/i18n";

function PartHead({
  lang,
  id,
  title,
  lead,
}: {
  lang: Lang;
  id: string;
  title: ReactNode; lead?: ReactNode;
}) {
  const part = getReport(lang).parts.find((p) => p.id === id)!;
  return (
    <header className={styles.partHead} data-reveal>
      <p className={styles.partLabel}>
        <span className={styles.partNo}>{part.no}</span>
        {part.label}
      </p>
      <h2 className={styles.partTitle}>{title}</h2>
      {lead ? <p className={styles.partLead}>{lead}</p> : null}
    </header>
  );
}

function Pill({ lang, status }: { lang: Lang; status: Status }) {
  const { statusLabel } = getReport(lang);
  return (
    <span className={styles.pill} data-status={status}>
      {statusLabel[status]}
    </span>
  );
}

function SmartLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return href.startsWith("http") ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children} <span aria-hidden="true">↗</span>
    </a>
  ) : (
    <Link href={href} className={className}>
      {children} <span aria-hidden="true">→</span>
    </Link>
  );
}

/** 學習報告。軒赫自己寫的部分在 src/blocks/report/（可以在後台改），老師寫的部分留在這裡 */
export default function LearningView({ lang }: { lang: Lang }) {
  const t = translator(lang);
  const works = getWorks(lang);
  const { assessments, courseGoals, domains, methods, nextCourse, observers, parts, report, roles, statusLabel, workDates } =
    getReport(lang);
  const ordered = [...works].sort((a, b) => workDates[a.slug].localeCompare(workDates[b.slug]));
  const online = works.filter((w) => w.play?.external).length;

  return (
    <article className={styles.page}>
      <ReportHead content={cover.content(lang)} mode={report.mode} lang={lang} />

      <div className={`container ${styles.layout}`}>
        <ReportToc parts={parts} />

        <div className={styles.body}>
          {/* ───────── 壹、學習目標 ───────── */}
          <section id="goals" className={styles.part}>
            <PartHead
              lang={lang}
              id="goals"
              title={t("想做到的事，和目前的進度。", "What I want to do, and how far I've come.")}
              lead={t("目標有兩種：一種是軒赫自己寫下的夢想，一種是這一階段課程想培養的能力。", "There are two kinds of goals: the dreams Hsuan-He wrote down himself, and the skills this stage of the course aims to build.")}
            />

            <h3 className={styles.subhead}>{t("自己訂的目標", "Goals I set myself")}</h3>
            <OwnGoals content={ownGoals.content(lang)} statusLabel={statusLabel} />
            <p className={styles.source}>{t("原文出自他的第一個網站（2026.10.11）。", "From his first website (2026.10.11).")}</p>

            <h3 className={styles.subhead}>{t("這一階段的課程目標", "Course goals for this stage")}</h3>
            <ol className={styles.goalList}>
              {courseGoals.map((g, i) => (
                <li key={g.goal} data-reveal style={delay(i * 0.05)}>
                  <span className={styles.goalNo}>{pad(i + 1)}</span>
                  <div className={styles.goalText}>
                    <p className={styles.goal}>{g.goal}</p>
                    <p className={styles.evidence}>
                      {t("對應：", "See: ")}
                      {g.href ? <SmartLink href={localize(lang, g.href)}>{g.evidence}</SmartLink> : g.evidence}
                    </p>
                  </div>
                  <Pill lang={lang} status={g.status} />
                </li>
              ))}
            </ol>
          </section>

          {/* ───────── 貳、課程與教學 ───────── */}
          <section id="course" className={styles.part}>
            <PartHead
              lang={lang}
              id="course"
              title={t("和 AI 一起做，再回頭弄懂。", "Make it with AI, then go back and understand it.")}
              lead={t(
                `${report.mode}。這一階段的作品，大部分程式是 AI 寫的；課堂的重點，是把做出來的東西拆開，弄懂它為什麼會動。`,
                `${report.mode}. AI wrote most of the code at this stage. In class we take the result apart and work out why it runs.`,
              )}
            />

            <h3 className={styles.subhead}>{t("分工", "Who does what")}</h3>
            <ul className={styles.roles}>
              {roles.map((r, i) => (
                <li key={r.who} data-reveal style={delay(i * 0.05)}>
                  <p className={styles.roleWho}>{r.who}</p>
                  <ul>
                    {r.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>

            <h3 className={styles.subhead}>{t("學習方式", "How I learn")}</h3>
            <ul className={styles.methods}>
              {methods.map((m, i) => (
                <li key={m.title} data-reveal style={delay(i * 0.05)}>
                  <span className={styles.methodNo}>{pad(i + 1)}</span>
                  <h4>{m.title}</h4>
                  <p>{m.body}</p>
                </li>
              ))}
            </ul>

            <h3 className={styles.subhead}>{t("課程進度", "Week by week")}</h3>
            <Weeks content={weeks.content(lang)} lang={lang} />

            <h3 className={styles.subhead}>{t("作品裡出現的各科概念", "School subjects inside the games")}</h3>
            <p className={styles.note}>
              {t("做遊戲會碰到很多科目的概念。這些多半是 AI 寫進程式裡的：出現在作品裡，不代表已經學會，這也是下一階段要一個一個弄懂的地方。", "Making games touches many school subjects. Most of these ideas were written into the code by AI, so appearing in a game doesn't mean they have been learned. Understanding them one by one is the next step.")}
            </p>
            <ul className={styles.domains}>
              {domains.map((d, i) => (
                <li key={d.name} data-reveal style={delay((i % 3) * 0.05)}>
                  <p className={styles.domainHead}>
                    <span className={styles.domainMark} aria-hidden="true">
                      {d.mark}
                    </span>
                    {d.name}
                  </p>
                  <ul className={styles.domainItems}>
                    {d.items.map((it) => (
                      <li key={it.text}>
                        <p>{it.text}</p>
                        <span>{it.from}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>

            <h3 className={styles.subhead}>{t("用到的工具與資源", "Tools and resources")}</h3>
            <Tools content={tools.content(lang)} />
          </section>

          {/* ───────── 參、學習成果 ───────── */}
          <section id="results" className={styles.part}>
            <PartHead
              lang={lang}
              id="results"
              title={t("四款作品，和還在學的地方。", "Four games, and what I'm still learning.")}
              lead={t("成果是可以實際打開來玩的作品，日期來自 Git 紀錄。不過作品能玩，不等於每一行程式都懂，所以這裡也寫下目前的程度。", "The results are games you can open and play, with dates from Git. A working game doesn't mean understanding every line, so my current level is written here too.")}
            />

            <dl className={styles.figures} data-reveal>
              <div>
                <dt>{t("作品", "Work")}</dt>
                <dd>
                  {works.length}
                  <small>{t("款", "games")}</small>
                </dd>
              </div>
              <div>
                <dt>{t("公開上線", "Online")}</dt>
                <dd>
                  {online}
                  <small>{t("款", "games")}</small>
                </dd>
              </div>
              <div>
                <dt>{t("個人網站", "Website")}</dt>
                <dd>
                  1<small>{t("個", "")}</small>
                </dd>
              </div>
              <div>
                <dt>{t("里程碑", "Milestones")}</dt>
                <dd>
                  <WeekCount content={weeks.content(lang)} />
                  <small>{t("個", "")}</small>
                </dd>
              </div>
            </dl>

            <h3 className={styles.subhead}>{t("成果紀錄", "Record of work")}</h3>
            <ol className={styles.records}>
              {ordered.map((w) => (
                <li key={w.slug}>
                  <time className={styles.recDate}>{workDates[w.slug]}</time>
                  <div className={styles.recMain}>
                    <Link href={localize(lang, `/works/${w.slug}/`)} className={styles.recTitle}>
                      {w.title}
                    </Link>
                    <span className={styles.recGenre}>
                      <BlockText id={workBlockId(w.slug)} field="genre" initial={w.genre} />
                    </span>
                  </div>
                  {!w.play ? (
                    <Link href={localize(lang, `/works/${w.slug}/`)} className={styles.recPlay}>
                      {t("看截圖", "Screenshots")} <span aria-hidden="true">→</span>
                    </Link>
                  ) : w.play.external ? (
                    <a href={w.play.href} target="_blank" rel="noopener noreferrer" className={styles.recPlay}>
                      {new URL(w.play.href).host} <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <Link href={localize(lang, `/works/${w.slug}/#play-here`)} className={styles.recPlay}>
                      {t("本站直接玩", "Play here")} <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </li>
              ))}
            </ol>

            <h3 className={styles.subhead}>{t("評量方式", "How we check learning")}</h3>
            <ul className={styles.methods} data-variant="plain">
              {assessments.map((a, i) => (
                <li key={a.title} data-reveal style={delay(i * 0.05)}>
                  <span className={styles.methodNo}>{pad(i + 1)}</span>
                  <h4>{a.title}</h4>
                  <p>{a.body}</p>
                </li>
              ))}
            </ul>

            <h3 className={styles.subhead}>{t("目前的程度", "Current level")}</h3>
            <Level content={level.content(lang)} lang={lang} />

            <Honors content={honors.content(lang)} lang={lang} />
          </section>

          {/* ───────── 肆、心得與挑戰 ───────── */}
          <section id="reflection" className={styles.part}>
            <PartHead
              lang={lang}
              id="reflection"
              title={t("做得出來，不代表看得懂。", "Making it isn't the same as understanding it.")}
              lead={t("用 AI 寫程式，很快就能做出能玩的遊戲；難的是停下來，弄懂它為什麼會動。這是很多用 AI 學程式的學生都會遇到的困境，下面是這一階段遇到的情況，和試著面對的方式。", "With AI you can make a playable game quickly. The hard part is stopping to understand why it runs. Many students who learn to code with AI face this. Here is what happened at this stage, and how we tried to deal with it.")}
            />

            <h3 className={styles.subhead}>{t("軒赫說", "In Hsuan-He's words")}</h3>
            <Words content={words.content(lang)} />

            <h3 className={styles.subhead}>{t("用 AI 寫程式的困境", "Challenges of coding with AI")}</h3>
            <Challenges content={challenges.content(lang)} lang={lang} />

            {observers.length > 0 ? (
              <>
                <h3 className={styles.subhead}>{t("老師與家長的觀察", "Notes from teachers and parents")}</h3>
                <div className={styles.observers}>
                  {observers.map((o) => (
                    <figure key={o.role + o.body} className={styles.observer}>
                      <blockquote>
                        <p>{o.body}</p>
                      </blockquote>
                      <figcaption>
                        {o.role}
                        {o.name ? ` · ${o.name}` : null}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </>
            ) : null}
          </section>

          {/* ───────── 伍、未來展望 ───────── */}
          <section id="next" className={styles.part}>
            <PartHead
              lang={lang}
              id="next"
              title={t("下一步：看懂自己做的遊戲。", "Next: understand the games I made.")}
              lead={t("前四週先把遊戲做出來；接下來要把它拆開，弄懂每個畫面、每個動作背後的原理。", "First we made the games. Now we take them apart to learn what is behind every picture and every move.")}
            />

            <div className={styles.course} data-reveal>
              <div className={styles.courseHead}>
                <p className={styles.courseKicker}>{t("下一階段課程", "Next course")}</p>
                <h3>{nextCourse.title}</h3>
                <p>{nextCourse.body}</p>
                <Link href={localize(lang, "/works/zombie/")} className={styles.courseLink}>
                  {t("認識〈等天光〉", "About Till Daybreak")} <span aria-hidden="true">→</span>
                </Link>
              </div>
              <ol className={styles.chapters}>
                {nextCourse.chapters.map((c, i) => (
                  <li key={c.title}>
                    <span className={styles.chNo}>{t(`第 ${i + 1} 章`, `Chapter ${i + 1}`)}</span>
                    <p className={styles.chTitle}>{c.title}</p>
                    <p className={styles.chSub}>{c.sub}</p>
                  </li>
                ))}
              </ol>
            </div>

            <h3 className={styles.subhead}>{t("接下來的目標", "Next goals")}</h3>
            <NextGoals content={future.content(lang)} statusLabel={statusLabel} />

            <p className={styles.closing} data-reveal>
              {t("這份報告會跟著新作品一起更新。", "This report will be updated along with new work.")}
              <Link href={localize(lang, "/#works")}>{t("回去看作品 →", "Back to the games →")}</Link>
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
