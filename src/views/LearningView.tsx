import Link from "next/link";
import type { ReactNode } from "react";
import PrintButton from "@/components/PrintButton";
import ReportToc from "@/components/ReportToc";
import { getJourney, getProfile, getToolbox } from "@/content/profile";
import { getReport, type Status } from "@/content/report";
import { getWorks } from "@/content/works";
import { localize, translator, type Lang } from "@/lib/i18n";
import styles from "./learning.module.css";

const pad = (n: number) => String(n).padStart(2, "0");
const delay = (i: number) => ({ "--reveal-delay": `${i * 0.05}s` }) as React.CSSProperties;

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

export default function LearningView({ lang }: { lang: Lang }) {
  const t = translator(lang);
  const profile = getProfile(lang);
  const journey = getJourney(lang);
  const toolbox = getToolbox(lang);
  const works = getWorks(lang);
  const {
    assessments,
    challenges,
    courseGoals,
    domains,
    honors,
    level,
    methods,
    nextCourse,
    nextGoals,
    observers,
    ownGoals,
    parts,
    report,
    roles,
    statusLabel,
    studentWords,
    weekly,
    workDates,
  } = getReport(lang);
  const ordered = [...works].sort((a, b) => workDates[a.slug].localeCompare(workDates[b.slug]));
  const online = works.filter((w) => w.play?.external).length;

  return (
    <article className={styles.page}>
      {/* ───────── 封面 ───────── */}
      <header className={`container ${styles.head}`}>
        <Link href={localize(lang, "/")} className={styles.back}>
          <span aria-hidden="true">←</span> {t("回到首頁", "Back to home")}
        </Link>

        <div className={styles.headGrid}>
          <div>
            <p className={styles.kicker}>
              <span className={styles.accent}>{t("學習報告", "Learning report")}</span>
              <span>{report.term}</span>
            </p>
            <h1 className={styles.title}>
              {t("這一季的", "What I learned")}
              <br />
              {t("學習紀錄。", "this season.")}
            </h1>
            <p className={styles.summary}>
              {t("依照自學學習報告的五個面向整理。這一階段的作品大多是和 AI 一起做的，所以這份紀錄也老實寫下：哪些已經懂了，哪些還在學。", "Organised into the five parts of a homeschool learning report. Most of this season's games were made with AI, so this record is honest about what I understand and what I am still learning.")}
            </p>
          </div>

          <div className={styles.metaBox}>
            <dl className={styles.meta}>
              <div>
                <dt>{t("學生", "Student")}</dt>
                <dd>
                  {t(`${profile.name}（${profile.age} 歲）`, `${profile.name} (age ${profile.age})`)}
                </dd>
              </div>
              <div>
                <dt>{t("期間", "Period")}</dt>
                <dd>
                  {report.from} – {report.to}
                </dd>
              </div>
              <div>
                <dt>{t("學習方式", "How I learn")}</dt>
                <dd>{report.mode}</dd>
              </div>
              <div>
                <dt>{t("最後更新", "Last updated")}</dt>
                <dd>{report.updated}</dd>
              </div>
            </dl>
            <PrintButton className={styles.print} />
          </div>
        </div>
      </header>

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
            <ol className={styles.ownGoals}>
              {ownGoals.map((g, i) => (
                <li key={g.goal} data-status={g.status} data-reveal style={delay(i)}>
                  <p className={styles.when}>{g.when}</p>
                  <p className={styles.ownGoal}>{g.goal}</p>
                  <p className={styles.ownNote}>
                    <span className={styles.mark} aria-hidden="true" />
                    {statusLabel[g.status]} · {g.note}
                  </p>
                </li>
              ))}
            </ol>
            <p className={styles.source}>{t("原文出自他的第一個網站（2026.10.11）。", "From his first website (2026.10.11).")}</p>

            <h3 className={styles.subhead}>{t("這一階段的課程目標", "Course goals for this stage")}</h3>
            <ol className={styles.goalList}>
              {courseGoals.map((g, i) => (
                <li key={g.goal} data-reveal style={delay(i)}>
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
                <li key={r.who} data-reveal style={delay(i)}>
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
                <li key={m.title} data-reveal style={delay(i)}>
                  <span className={styles.methodNo}>{pad(i + 1)}</span>
                  <h4>{m.title}</h4>
                  <p>{m.body}</p>
                </li>
              ))}
            </ul>

            <h3 className={styles.subhead}>{t("課程進度", "Week by week")}</h3>
            <ol className={styles.weeks}>
              {journey.map((j, i) => (
                <li key={j.date} data-reveal style={delay(i)}>
                  <p className={styles.weekNo}>
                    {t(`第 ${i + 1} 週`, `Week ${i + 1}`)}
                    <time>{j.date}</time>
                  </p>
                  <div className={styles.weekBody}>
                    <h4>{j.title}</h4>
                    <p>{j.body}</p>
                  </div>
                  <ul className={styles.concepts} aria-label={t("這週接觸到的概念", "Ideas met this week")}>
                    {weekly[j.date]?.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>

            <h3 className={styles.subhead}>{t("作品裡出現的各科概念", "School subjects inside the games")}</h3>
            <p className={styles.note}>
              {t("做遊戲會碰到很多科目的概念。這些多半是 AI 寫進程式裡的：出現在作品裡，不代表已經學會，這也是下一階段要一個一個弄懂的地方。", "Making games touches many school subjects. Most of these ideas were written into the code by AI, so appearing in a game doesn't mean they have been learned. Understanding them one by one is the next step.")}
            </p>
            <ul className={styles.domains}>
              {domains.map((d, i) => (
                <li key={d.name} data-reveal style={delay(i % 3)}>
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
            <ul className={styles.tools}>
              {toolbox.map((t) => (
                <li key={t.name}>
                  <span className={styles.toolName}>{t.name}</span>
                  <span className={styles.toolUse}>{t.usedIn}</span>
                </li>
              ))}
            </ul>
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
                  {journey.length}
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
                    <span className={styles.recGenre}>{w.genre}</span>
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
                <li key={a.title} data-reveal style={delay(i)}>
                  <span className={styles.methodNo}>{pad(i + 1)}</span>
                  <h4>{a.title}</h4>
                  <p>{a.body}</p>
                </li>
              ))}
            </ul>

            <h3 className={styles.subhead}>{t("目前的程度", "Current level")}</h3>
            <div className={styles.level}>
              <div data-reveal>
                <p className={styles.levelHead} data-kind="can">
                  {t("做得到", "Can do")}
                </p>
                <ul>
                  {level.can.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
              <div data-reveal style={delay(1)}>
                <p className={styles.levelHead} data-kind="practicing">
                  {t("還在練習", "Still practising")}
                </p>
                <ul>
                  {level.practicing.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>

            {honors.length > 0 ? (
              <>
                <h3 className={styles.subhead}>{t("獲獎與參賽", "Awards and competitions")}</h3>
                <ul className={styles.tools}>
                  {honors.map((h) => (
                    <li key={h.title}>
                      <span className={styles.toolName}>{h.date}</span>
                      <span className={styles.toolUse}>
                        {h.title}
                        {h.note ? ` (${h.note})` : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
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
            <div className={styles.quotes}>
              {studentWords.map((q, i) => (
                <figure key={q.quote} className={styles.quote} data-size={i === 0 ? "lg" : "sm"} data-reveal>
                  <blockquote>
                    <p>{q.quote}</p>
                  </blockquote>
                  <figcaption>{q.source}</figcaption>
                </figure>
              ))}
            </div>

            <h3 className={styles.subhead}>{t("用 AI 寫程式的困境", "Challenges of coding with AI")}</h3>
            <ol className={styles.challenges}>
              {challenges.map((c, i) => (
                <li key={c.title} data-reveal style={delay(i)}>
                  <p className={styles.chMeta}>
                    <span>{pad(i + 1)}</span>
                    {c.title}
                    {c.example ? (
                      <small>
                        {t("例：", "Example: ")}
                        {c.example.work} · {c.example.date}
                      </small>
                    ) : null}
                  </p>
                  <dl className={styles.chGrid}>
                    <div>
                      <dt>{t("遇到的困境", "The problem")}</dt>
                      <dd>{c.problem}</dd>
                    </div>
                    <div>
                      <dt>{t("怎麼面對", "What we do")}</dt>
                      <dd>{c.approach}</dd>
                    </div>
                    <div className={styles.chLearned}>
                      <dt>{t("想養成的習慣", "The habit to build")}</dt>
                      <dd>{c.habit}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ol>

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
            <ol className={styles.goalList}>
              {nextGoals.map((g, i) => (
                <li key={g.goal} data-reveal style={delay(i)}>
                  <span className={styles.goalNo}>{pad(i + 1)}</span>
                  <div className={styles.goalText}>
                    <p className={styles.goal}>{g.goal}</p>
                    <p className={styles.evidence}>{g.note}</p>
                  </div>
                  <Pill lang={lang} status={g.status} />
                </li>
              ))}
            </ol>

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
