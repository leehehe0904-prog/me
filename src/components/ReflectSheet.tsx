"use client";

import Image from "next/image";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { CardItem, MatchItem, OrderItem, Reflect, TextItem, Video } from "@/content/reflect";
import { translator } from "@/lib/i18n";
import { fromAnswers, sheetId, type Saved } from "@/lib/sheet";
import { useStudent } from "@/lib/student";
import { useLang } from "@/lib/useLang";
import styles from "./ReflectSheet.module.css";

/**
 * 學習單的內容：只能看，要寫一律到後台（cms/plugins/worksheet）。
 * 顯示的順序：學生在後台發佈的 → 寫在內容裡的（answers）→ 這台電腦以前在網頁上寫的 → 空白，只有題目。
 */

const pad = (n: number) => String(n).padStart(2, "0");
const has = (v: number | undefined) => v != null && v >= 0;

const never = () => () => {};
/** 以前可以直接在網頁上作答，寫的字留在瀏覽器裡（localStorage）。這裡只讀不寫，免得學生找不到自己寫過的 */
function useOldDraft(key: string): Saved | null {
  const raw = useSyncExternalStore(
    never,
    () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
  return useMemo(() => {
    try {
      const d = JSON.parse(raw ?? "null") as Saved | null;
      const wrote =
        Object.values(d?.a ?? {}).some((x) => x.trim()) ||
        Object.values(d?.m ?? {}).some((r) => Object.values(r).some(has)) ||
        Object.values(d?.c ?? {}).some(has);
      return wrote ? d : null;
    } catch {
      return null;
    }
  }, [raw]);
}

export default function ReflectSheet({ sheet }: { sheet: Reflect }) {
  const lang = useLang();
  const t = translator(lang);
  const published = useStudent()?.worksheets[sheetId(sheet)];
  const done = useMemo(() => published ?? (sheet.answers ? fromAnswers(sheet, sheet.answers) : null), [published, sheet]);
  const draft = useOldDraft(sheet.storageKey);
  const data = done ?? draft;
  const blank = !data;
  const by = [data?.name, data?.date?.replaceAll("-", "/")].filter(Boolean).join(" · ");

  const all = sheet.parts.flatMap((p) => p.items ?? []);
  const numbers = new Map(all.map((it, i) => [it.id, i + 1]));

  return (
    <div>
      <dl className={styles.meta}>
        <div>
          <dt>{t("範圍", "Topics")}</dt>
          <dd>{sheet.lesson}</dd>
        </div>
        {by ? (
          <div>
            <dt>{t("作答", "Answered by")}</dt>
            <dd>{by}</dd>
          </div>
        ) : null}
      </dl>

      {!done && draft ? (
        <p className={styles.draft}>
          {t(
            "這是以前在這台電腦的網頁上寫的，別人看不到。到後台寫好、按「發佈」以後，才會出現在網站上。",
            "This was written earlier in this browser, so nobody else can see it. It appears on the site once it is published from the admin.",
          )}
        </p>
      ) : null}

      {done && lang === "en" ? (
        <p className={styles.original}>Hsuan-He&apos;s answers are shown in his own words, in Chinese.</p>
      ) : null}

      {sheet.parts.map((part) => (
        <section key={part.id} id={`part-${part.id}`} className={styles.part} aria-labelledby={`part-${part.id}-title`}>
          <header className={styles.partHead}>
            <span className={styles.partNo}>{part.no}</span>
            <h2 id={`part-${part.id}-title`} className={styles.partTitle}>
              {part.title}
            </h2>
            {part.lead ? <p className={styles.partLead}>{part.lead}</p> : null}
          </header>

          {part.figure === "branches" ? <Branches /> : null}
          {part.video ? <VideoBox video={part.video} /> : null}

          {part.items?.map((it) => (
            <div key={it.id} className={styles.q} data-kind={it.kind}>
              <div className={styles.qNo} aria-hidden="true">
                {pad(numbers.get(it.id) ?? 0)}
              </div>
              <div className={styles.qBody}>
                {it.kind === "text" ? (
                  <TextQ it={it} value={data?.a?.[it.id]} blank={blank} />
                ) : it.kind === "order" ? (
                  <OrderQ it={it} picked={data?.m?.[it.id] ?? {}} blank={blank} />
                ) : it.kind === "match" ? (
                  <>
                    {it.figure === "stepmap" ? <StepMap /> : null}
                    <MatchQ it={it} picked={data?.m?.[it.id] ?? {}} blank={blank} />
                  </>
                ) : it.kind === "pick" ? (
                  <>
                    <QHead q={it.q} hint={it.hint} />
                    <Choices rows={it.rows} options={it.options} picked={data?.m?.[it.id] ?? {}} blank={blank} />
                  </>
                ) : (
                  <CardQ it={it} values={data?.a ?? {}} blank={blank} />
                )}
              </div>
            </div>
          ))}

          {part.checks ? (
            <Choices rows={part.checks} options={sheet.levels} picked={data?.c ?? {}} blank={blank} warnFirst />
          ) : null}
        </section>
      ))}
    </div>
  );
}

function QHead({ q, hint }: { q: string; hint?: string }) {
  const t = translator(useLang());
  return (
    <div>
      <p className={styles.qText}>{q}</p>
      {hint ? (
        <p className={styles.hint}>
          <span className={styles.hintTag}>{t("提示", "Hint")}</span>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** 寫好的字。整張都還沒寫（blank）時什麼都不顯示，只留題目 */
function Answer({ value, blank }: { value: string | undefined; blank: boolean }) {
  const t = translator(useLang());
  if (blank) return null;
  return value?.trim() ? <p className={styles.answer}>{value}</p> : <p className={styles.none}>{t("這題還沒寫", "Not answered yet")}</p>;
}

function TextQ({ it, value, blank }: { it: TextItem; value: string | undefined; blank: boolean }) {
  return (
    <>
      <QHead q={it.q} hint={it.hint} />
      {it.shots?.length ? (
        <div className={styles.shots} data-count={it.shots.length}>
          {it.shots.map((s) => (
            <figure key={s.alt} className={styles.shot}>
              <Image src={s.src} alt={s.alt} placeholder="blur" sizes="(max-width: 760px) 100vw, 420px" />
              <figcaption>{s.caption}</figcaption>
            </figure>
          ))}
        </div>
      ) : null}
      <Answer value={value} blank={blank} />
    </>
  );
}

/** 老師的參考答案：摺起來 */
function Answers({ children }: { children: React.ReactNode }) {
  const t = translator(useLang());
  return (
    <details className={styles.key}>
      <summary>{t("老師的參考答案", "Teacher's answer key")}</summary>
      {children}
    </details>
  );
}

type PickProps = { picked: Record<string, number>; blank: boolean };

/** 還沒寫：照題目的次序列出來；寫好了：照學生排的次序 */
function OrderQ({ it, picked, blank }: PickProps & { it: OrderItem }) {
  const steps = it.items.map((text, i) => ({ text, no: picked[i] }));
  if (!blank) steps.sort((a, b) => (has(a.no) ? a.no : 99) - (has(b.no) ? b.no : 99));
  return (
    <>
      <QHead q={it.q} hint={it.hint} />
      <ul className={styles.order}>
        {steps.map((x) => (
          <li key={x.text}>
            {blank ? null : <b>{has(x.no) ? x.no : "–"}</b>}
            {x.text}
          </li>
        ))}
      </ul>
      <Answers>
        <ol className={styles.keyList}>
          {it.items
            .map((text, i) => ({ text, k: it.answer[i] }))
            .sort((a, b) => a.k - b.k)
            .map((x) => (
              <li key={x.text}>{x.text}</li>
            ))}
        </ol>
        {it.note ? <p className={styles.keyNote}>{it.note}</p> : null}
      </Answers>
    </>
  );
}

function MatchQ({ it, picked, blank }: PickProps & { it: MatchItem }) {
  return (
    <>
      <QHead q={it.q} hint={it.hint} />
      <Choices rows={it.rows} options={it.options} picked={picked} blank={blank} />
      <Answers>
        <dl className={styles.keyMatch}>
          {it.rows.map((row, i) => (
            <div key={row}>
              <dt>{row}</dt>
              <dd>{it.options[it.answer[i]]}</dd>
            </div>
          ))}
        </dl>
      </Answers>
    </>
  );
}

/** 每一列選一個：連連看、選一選和自我檢核共用。還沒寫的時候列出有哪些選項 */
function Choices({
  rows,
  options,
  picked,
  blank,
  warnFirst = false,
}: PickProps & {
  rows: string[];
  options: string[];
  /** 第一個選項（還不太會）用琥珀色 */
  warnFirst?: boolean;
}) {
  const t = translator(useLang());
  return (
    <>
      {blank ? (
        <p className={styles.options}>
          <span className={styles.hintTag}>{t("選項", "Options")}</span>
          {options.map((o) => (
            <span key={o}>{o}</span>
          ))}
        </p>
      ) : null}
      <ul className={styles.choices}>
        {rows.map((row, i) => {
          const v = picked[i];
          return (
            <li key={row}>
              <span>{row}</span>
              {blank ? null : has(v) ? (
                <b data-warn={(warnFirst && v === 0) || undefined}>{options[v]}</b>
              ) : (
                <span className={styles.none}>{t("還沒選", "Not chosen yet")}</span>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function CardQ({ it, values, blank }: { it: CardItem; values: Record<string, string>; blank: boolean }) {
  return (
    <>
      <QHead q={it.q} hint={it.hint} />
      <div className={styles.card}>
        <p className={styles.cardTitle}>{it.title}</p>
        {it.fields.map((f) => (
          <div key={f.id} className={styles.cardRow}>
            <p className={styles.cardLabel}>{f.label}</p>
            <div className={styles.cardField}>
              {blank ? (
                <p className={styles.none}>{f.placeholder}</p>
              ) : (
                <Answer value={values[`${it.id}.${f.id}`]} blank={false} />
              )}
            </div>
          </div>
        ))}
      </div>
      {it.example ? (
        <details className={styles.example}>
          <summary>{it.example.title}</summary>
          <dl>
            {it.example.rows.map(([l, t]) => (
              <div key={l}>
                <dt>{l}</dt>
                <dd>{t}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}
    </>
  );
}

const mmss = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;

/** 影片：點時間就從那裡開始播（換掉 iframe 的網址，不用另外載入 YouTube 的程式） */
function VideoBox({ video }: { video: Video }) {
  const t = translator(useLang());
  const [start, setStart] = useState<number | null>(null);
  const src = `https://www.youtube-nocookie.com/embed/${video.youtube}?rel=0${start != null ? `&start=${start}&autoplay=1` : ""}`;
  return (
    <div className={styles.video}>
      <div className={styles.videoFrame}>
        <iframe
          key={start ?? "first"}
          src={src}
          title={video.title}
          loading="lazy"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
      <div>
        <p className={styles.videoTitle}>
          {t("影片：", "Video: ")}
          {video.title}
          <span>{t(`（${video.by}）`, ` (${video.by})`)}</span>
        </p>
        <p className={styles.marksLabel}>
          {t("點時間，從那一段開始播：", "Tap a time to start from there:")}
        </p>
        <ul className={styles.marks}>
          {video.marks.map((m) => (
            <li key={m.t}>
              <button type="button" className={styles.mark} data-on={start === m.t} onClick={() => setStart(m.t)}>
                <span className={styles.markT}>{mmss(m.t)}</span>
                {m.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** 數步數的地圖：# 是牆、P 是你、Z 是殭屍，★●▲ 留給學生算 */
const STEP_MAP = ["...★.....", "..●#.....", "...#...P.", ".Z.#▲....", "...###..."];
/** 從「你」開始一格一格往外數步數，和遊戲裡的「流場」一樣的算法 */
function countSteps(map: string[]) {
  const steps = map.map((row) => [...row].map(() => -1));
  const y0 = map.findIndex((row) => row.includes("P"));
  const queue = [[map[y0].indexOf("P"), y0]];
  steps[y0][queue[0][0]] = 0;
  for (const [x, y] of queue)
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]])
      if (map[ny]?.[nx] && map[ny][nx] !== "#" && steps[ny][nx] < 0) {
        steps[ny][nx] = steps[y][x] + 1;
        queue.push([nx, ny]);
      }
  return steps;
}
const STEPS = countSteps(STEP_MAP);
const CELL = 56;

function StepMap() {
  const t = translator(useLang());
  return (
    <figure className={`${styles.branches} ${styles.stepMap}`}>
      <svg viewBox={`-2 -2 ${STEP_MAP[0].length * CELL + 4} ${STEP_MAP.length * CELL + 4}`} role="img" aria-labelledby="stepmap-desc">
        <desc id="stepmap-desc">
          {t(
            "一張格子地圖，中間有一道牆，只有最上面一排可以通過。你在牆的右邊，殭屍在牆的左邊。每一格寫著從你的位置走過來要幾步，★、●、▲ 三格沒有寫。",
            "A grid map with a wall in the middle; only the top row is open. You are right of the wall and the zombie is left of it. Each square shows how many steps it is from you. The squares ★, ● and ▲ are left blank.",
          )}
        </desc>
        {STEP_MAP.flatMap((row, y) =>
          [...row].map((c, x) => {
            const kind = c === "#" ? "wall" : c === "P" ? "you" : c === "Z" ? "zombie" : c === "." ? "floor" : "blank";
            const cx = (x + 0.5) * CELL;
            const cy = (y + 0.5) * CELL;
            const label = kind === "floor" ? STEPS[y][x] : kind === "you" ? t("你", "You") : kind === "zombie" ? t("殭屍", "Zombie") : c;
            return (
              <g key={`${x}-${y}`} data-cell={kind} className={styles.cell}>
                <rect x={x * CELL + 1.5} y={y * CELL + 1.5} width={CELL - 3} height={CELL - 3} rx="4" />
                {kind === "wall" ? null : (
                  <text x={cx} y={kind === "zombie" ? cy - 3 : cy + 7} textAnchor="middle">
                    {label}
                  </text>
                )}
                {kind === "zombie" ? (
                  <text x={cx} y={cy + 18} textAnchor="middle">
                    {STEPS[y][x]}
                  </text>
                ) : null}
              </g>
            );
          }),
        )}
      </svg>
      <figcaption>{t("沒有數字的實心格子是牆，不能走。", "The solid squares with no number are walls.")}</figcaption>
    </figure>
  );
}

/** 分支示意圖：main（灰）、lesson5-sky（朱）、一個一個 commit（圓點） */
function Branches() {
  const t = translator(useLang());
  return (
    <figure className={styles.branches}>
      <div className={styles.branchesScroll}>
        <svg viewBox="0 0 760 230" role="img" aria-labelledby="branches-desc">
          <desc id="branches-desc">
            {t(
              "灰色的 main 往右走；從第二個圓點開出紅色的 lesson5-sky 分支，上面有空島、射箭、風暴王三個 commit；最後合併回 main，檢查通過才更新到大家玩的網站。",
              "The grey main line runs right. A red lesson5-sky branch leaves it at the second dot, with three commits (sky islands, archery, storm king), then merges back into main. The site is updated once the checks pass.",
            )}
          </desc>
          <line x1="24" y1="160" x2="740" y2="160" className={styles.bMain} />
          <path d="M150 160 C 190 160, 190 80, 240 80 L 520 80 C 570 80, 570 160, 610 160" className={styles.bBranch} />
          {[70, 150, 610, 690].map((x) => (
            <circle key={x} cx={x} cy="160" r="9" className={styles.bDotMain} />
          ))}
          {(
            [
              [290, t("空島", "Sky islands")],
              [380, t("射箭", "Archery")],
              [470, t("風暴王", "Storm king")],
            ] as const
          ).map(([x, t]) => (
            <g key={t}>
              <circle cx={x} cy="80" r="9" className={styles.bDot} />
              <text x={x} y="112" className={styles.bSmall} textAnchor="middle">
                {t}
              </text>
            </g>
          ))}
          <text x="240" y="50" className={styles.bLabelRed}>
            {t("lesson5-sky（分支）", "lesson5-sky (branch)")}
          </text>
          <text x="24" y="200" className={styles.bLabel}>
            {t("main（大家在玩的版本）", "main (what everyone plays)")}
          </text>
          <text x="140" y="128" className={styles.bNote} textAnchor="end">
            {t("① 開分支", "① Open a branch")}
          </text>
          <text x="380" y="140" className={styles.bNote} textAnchor="middle">
            {t("② 做好一小步，就存一個 commit", "② One small step, one commit")}
          </text>
          <text x="622" y="128" className={styles.bNote}>
            {t("③ 合併回 main", "③ Merge into main")}
          </text>
          <text x="740" y="200" className={styles.bNote} textAnchor="end">
            {t("檢查（CI）通過 → 更新網站", "Checks (CI) pass → site updated")}
          </text>
        </svg>
      </div>
    </figure>
  );
}
