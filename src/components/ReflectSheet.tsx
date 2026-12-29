"use client";

import Image from "next/image";
import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Answers, CardItem, Item, MatchItem, OrderItem, Reflect, TextItem, Video } from "@/content/reflect";
import { translator } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";
import styles from "./ReflectSheet.module.css";

/**
 * 心得單的作答區：直接在網頁上作答，每改一個地方就存進這台電腦的瀏覽器（localStorage），
 * 下次打開還在；列印時，作答欄與下拉選單會換成印得出來的文字。
 * 內容裡寫了學生填好的答案（answers）時，只顯示那一份答案，不能作答。
 */

type Saved = {
  name?: string;
  date?: string;
  /** 寫字的答案：題目 id（小卡是「題目 id.欄位 id」） */
  a?: Record<string, string>;
  /** 排順序、連連看、選一選：題目 id → 第幾列 → 選了什麼（-1＝沒選） */
  m?: Record<string, Record<string, number>>;
  /** 自我檢核：第幾句 → 選了第幾個程度 */
  c?: Record<string, number>;
  /** 最後儲存的時間 */
  at?: number;
};

// 用 localStorage 當資料來源；無痕模式之類存不進去時，至少這次開著的時候還留在記憶體
const memory = new Map<string, string>();
const listeners = new Set<() => void>();
function read(key: string) {
  try {
    const v = localStorage.getItem(key);
    if (v != null) return v;
  } catch {}
  return memory.get(key) ?? "";
}
function write(key: string, value: string | null) {
  if (value == null) memory.delete(key);
  else memory.set(key, value);
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
  listeners.forEach((f) => f());
}
/** 存一份新的內容，順便記下儲存時間 */
function saveSheet(key: string, next: Saved) {
  write(key, JSON.stringify({ ...next, at: Date.now() }));
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb); // 另一個分頁改了也跟著更新
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

const count = (s: string) => s.replace(/\s/g, "").length;
const pad = (n: number) => String(n).padStart(2, "0");
const has = (v: number | undefined) => v != null && v >= 0;
const LETTERS = "ABCDEFGH";

/** 內容裡寫好的答案，換成和瀏覽器裡存的一樣的格式 */
function fromAnswers(sheet: Reflect, ans: Answers): Saved {
  const m: NonNullable<Saved["m"]> = {};
  for (const it of sheet.parts.flatMap((p) => p.items ?? [])) {
    const got = ans.picks[it.id];
    if (!got || it.kind === "text" || it.kind === "card") continue;
    const at = (v: number | string) =>
      it.kind === "order" ? Number(v) : it.kind === "match" ? LETTERS.indexOf(String(v)) : it.options.indexOf(String(v));
    m[it.id] = Object.fromEntries(got.map((v, i) => [i, at(v)]));
  }
  const c = Object.fromEntries(ans.checks.map((l, i) => [i, sheet.levels.indexOf(l)]));
  return { name: ans.name, date: ans.date, a: ans.text, m, c };
}

/** 一題有沒有作答：寫字的有字、小卡有一格有字、選的每一列都選了 */
function isAnswered(it: Item, d: Saved) {
  if (it.kind === "text") return !!(d.a?.[it.id] ?? "").trim();
  if (it.kind === "card") return it.fields.some((f) => (d.a?.[`${it.id}.${f.id}`] ?? "").trim());
  const rows = it.kind === "order" ? it.items : it.rows;
  return rows.every((_, i) => has(d.m?.[it.id]?.[i]));
}

export default function ReflectSheet({ sheet, defaultName }: { sheet: Reflect; defaultName: string }) {
  const lang = useLang();
  const t = translator(lang);
  const key = sheet.storageKey;
  // 伺服器上（靜態輸出時）沒有 localStorage：先畫空白，到瀏覽器再讀出來
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const stored = useMemo<Saved>(() => {
    if (!raw) return {};
    try {
      return JSON.parse(raw) as Saved;
    } catch {
      return {};
    }
  }, [raw]);
  // 已經填好的心得單：只顯示內容裡的答案
  const done = useMemo(() => (sheet.answers ? fromAnswers(sheet, sheet.answers) : null), [sheet]);
  const data = done ?? stored;

  const save = (patch: Partial<Saved>) => saveSheet(key, { ...data, ...patch });
  const setText = (k: string, text: string) => save({ a: { ...data.a, [k]: text } });
  const setPick = (id: string, row: number, v: number) => save({ m: { ...data.m, [id]: { ...data.m?.[id], [row]: v } } });

  const areas = useRef(new Map<string, HTMLTextAreaElement>());
  const bind = (k: string) => (el: HTMLTextAreaElement | null) => {
    if (el) areas.current.set(k, el);
    else areas.current.delete(k);
  };
  const addStarter = (k: string, starter: string) => {
    const cur = data.a?.[k] ?? "";
    const next = cur.trim() ? `${cur.replace(/\s+$/, "")}\n${starter}` : starter;
    setText(k, next);
    // 馬上把游標移到作答欄，接著打的字才不會掉；畫面更新後再把游標放到最後（這中間已經又打了字就不動）
    const el = areas.current.get(k);
    el?.focus();
    requestAnimationFrame(() => {
      if (el && el.value === next) el.setSelectionRange(next.length, next.length);
    });
  };

  const clear = () => {
    if (window.confirm(t("確定要清除這張心得單的所有內容嗎？清除以後沒辦法復原。", "Clear everything on this worksheet? This can't be undone."))) write(key, null);
  };

  const all = sheet.parts.flatMap((p) => p.items ?? []);
  const answered = all.filter((it) => isAnswered(it, data)).length;
  const words = Object.values(data.a ?? {}).reduce((n, s) => n + count(s), 0);
  const numbers = new Map(all.map((it, i) => [it.id, i + 1]));

  return (
    <div className={styles.sheet} data-done={done ? "" : undefined}>
      <div className={styles.who}>
        {done ? (
          <>
            <p className={styles.whoField}>
              <span>{t("姓名", "Name")}</span>
              <b className={styles.whoValue}>{done.name}</b>
            </p>
            <p className={styles.whoField}>
              <span>{t("日期", "Date")}</span>
              <b className={styles.whoValue}>{done.date?.replaceAll("-", "/")}</b>
            </p>
          </>
        ) : (
          <>
            <label className={styles.whoField}>
              <span>{t("姓名", "Name")}</span>
              <input
                type="text"
                value={data.name ?? defaultName}
                onChange={(e) => save({ name: e.target.value })}
                autoComplete="off"
              />
            </label>
            <label className={styles.whoField}>
              <span>{t("日期", "Date")}</span>
              <input
                type="date"
                value={data.date ?? ""}
                data-empty={!data.date || undefined}
                onChange={(e) => save({ date: e.target.value })}
              />
            </label>
          </>
        )}
        <p className={styles.whoLesson}>
          <span>{t("範圍", "Topics")}</span>
          {sheet.lesson}
        </p>
      </div>

      {done ? null : (
        <div className={styles.status} data-print="hide" aria-live="polite">
          {raw === null ? (
            <span>{t("讀取中…", "Loading…")}</span>
          ) : (
            <>
              <span className={styles.dot} data-on={!!data.at} aria-hidden="true" />
              <span>
                {data.at
                  ? `${t("已自動存在這台電腦的瀏覽器裡", "Saved in this browser")} · ${new Date(data.at).toLocaleString(t("zh-TW", "en-US"), { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}`
                  : t("還沒開始寫。一作答就會自動儲存在這台電腦的瀏覽器裡", "Nothing written yet. Your answers will be saved in this browser as you go")}
              </span>
              <span className={styles.progress}>
                {t(
                  `已完成 ${answered} / ${all.length} 題 · ${words} 字`,
                  `${answered} of ${all.length} questions answered`,
                )}
              </span>
              {data.at ? (
                <button type="button" className={styles.clear} onClick={clear}>
                  {t("清除重填", "Clear and start again")}
                </button>
              ) : null}
            </>
          )}
        </div>
      )}

      {done && lang === "en" ? (
        <p className={styles.original}>Hsuan-He&apos;s answers are shown in his own words, in Chinese.</p>
      ) : null}

      {sheet.parts.map((part) => (
        <section key={part.id} className={styles.part} aria-labelledby={`part-${part.id}`}>
          <header className={styles.partHead}>
            <span className={styles.partNo}>{part.no}</span>
            <h2 id={`part-${part.id}`} className={styles.partTitle}>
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
                  <TextQ
                    it={it}
                    value={data.a?.[it.id] ?? ""}
                    onChange={(t) => setText(it.id, t)}
                    onStarter={(s) => addStarter(it.id, s)}
                    bind={bind(it.id)}
                    readOnly={!!done}
                  />
                ) : it.kind === "order" ? (
                  <OrderQ
                    it={it}
                    picked={data.m?.[it.id] ?? {}}
                    onPick={done ? undefined : (r, v) => setPick(it.id, r, v)}
                  />
                ) : it.kind === "match" ? (
                  <>
                    {it.figure === "stepmap" ? <StepMap /> : null}
                    <MatchQ
                      it={it}
                      picked={data.m?.[it.id] ?? {}}
                      onPick={done ? undefined : (r, v) => setPick(it.id, r, v)}
                    />
                  </>
                ) : it.kind === "pick" ? (
                  <>
                    <QHead id={`q-${it.id}`} q={it.q} hint={it.hint} />
                    <ChoiceTable
                      rows={it.rows}
                      options={it.options}
                      picked={data.m?.[it.id] ?? {}}
                      onPick={done ? undefined : (r, v) => setPick(it.id, r, v)}
                      numbered={false}
                    />
                  </>
                ) : (
                  <CardQ it={it} values={data.a ?? {}} onChange={setText} bind={bind} readOnly={!!done} />
                )}
              </div>
            </div>
          ))}

          {part.checks ? (
            <ChoiceTable
              rows={part.checks}
              options={sheet.levels}
              picked={data.c ?? {}}
              onPick={done ? undefined : (r, v) => save({ c: { ...data.c, [r]: v } })}
              numbered
              warnFirst
            />
          ) : null}
        </section>
      ))}
    </div>
  );
}

function QHead({ id, q, hint, label = false }: { id: string; q: string; hint?: string; label?: boolean }) {
  const t = translator(useLang());
  return (
    <div>
      {label ? (
        <label htmlFor={id} className={styles.qText}>
          {q}
        </label>
      ) : (
        <p id={id} className={styles.qText}>
          {q}
        </p>
      )}
      {hint ? (
        <p className={styles.hint}>
          <span className={styles.hintTag}>{t("提示", "Hint")}</span>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** 有橫線的作答欄：跟著字數長高；列印時改印旁邊那一份文字（textarea 印不出超過框的字） */
function Answer({
  id,
  value,
  onChange,
  lines,
  placeholder,
  bind,
  readOnly = false,
}: {
  id: string;
  value: string;
  onChange: (text: string) => void;
  lines: number;
  placeholder: string;
  bind?: (el: HTMLTextAreaElement | null) => void;
  /** 只顯示寫好的答案 */
  readOnly?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  const style = { "--lines": lines } as React.CSSProperties;
  if (readOnly)
    return (
      <div id={id} className={styles.printAnswer} style={style} data-show>
        {value}
      </div>
    );
  return (
    <>
      <textarea
        id={id}
        ref={(el) => {
          ref.current = el;
          bind?.(el);
        }}
        className={styles.answer}
        style={style}
        rows={lines}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        spellCheck={false}
      />
      <div className={styles.printAnswer} style={style} aria-hidden="true">
        {value}
      </div>
    </>
  );
}

function TextQ({
  it,
  value,
  onChange,
  onStarter,
  bind,
  readOnly,
}: {
  it: TextItem;
  value: string;
  onChange: (text: string) => void;
  onStarter: (starter: string) => void;
  bind: (el: HTMLTextAreaElement | null) => void;
  readOnly: boolean;
}) {
  const t = translator(useLang());
  const id = `q-${it.id}`;
  return (
    <>
      <QHead id={id} q={it.q} hint={it.hint} label={!readOnly} />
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
      {it.starters?.length && !readOnly ? (
        <div className={styles.starters} data-print="hide">
          <span className={styles.startersLabel}>{t("句子開頭", "Sentence starters")}</span>
          {it.starters.map((s) => (
            <button key={s} type="button" className={styles.starter} onClick={() => onStarter(s)}>
              {s}…
            </button>
          ))}
        </div>
      ) : null}
      <Answer
        id={id}
        value={value}
        onChange={onChange}
        lines={it.lines ?? 3}
        placeholder={t("寫在這裡", "Write here")}
        bind={bind}
        readOnly={readOnly}
      />
      {readOnly ? null : (
        <p className={styles.count} data-print="hide">
          {t(`${count(value)} 字`, `${count(value)} characters`)}
        </p>
      )}
    </>
  );
}

/** 老師的參考答案：摺起來，列印時不印 */
function Answers({ children }: { children: React.ReactNode }) {
  const t = translator(useLang());
  return (
    <details className={styles.key} data-print="hide">
      <summary>{t("老師的參考答案", "Teacher's answer key")}</summary>
      {children}
    </details>
  );
}

/** onPick 沒給＝只顯示寫好的答案 */
type PickProps = { picked: Record<string, number>; onPick?: (row: number, v: number) => void };

function OrderQ({ it, picked, onPick }: PickProps & { it: OrderItem }) {
  const t = translator(useLang());
  const n = it.items.length;
  const used = new Map<number, number>();
  it.items.forEach((_, i) => {
    const v = picked[i];
    if (has(v)) used.set(v, (used.get(v) ?? 0) + 1);
  });
  return (
    <>
      <QHead id={`q-${it.id}`} q={it.q} hint={it.hint} />
      <ol className={styles.order}>
        {it.items.map((text, i) => {
          const v = picked[i];
          const dup = has(v) && (used.get(v) ?? 0) > 1;
          return (
            <li key={text} data-dup={dup || undefined} data-set={has(v) || undefined}>
              {onPick ? (
                <select
                  className={styles.orderPick}
                  value={has(v) ? v : -1}
                  onChange={(e) => onPick(i, +e.target.value)}
                  aria-label={t(`「${text}」是第幾步`, `Which step is “${text}”?`)}
                >
                  <option value={-1}>?</option>
                  {Array.from({ length: n }, (_, k) => (
                    <option key={k} value={k + 1}>
                      {k + 1}
                    </option>
                  ))}
                </select>
              ) : null}
              <span className={styles.orderPrint} aria-hidden={onPick ? true : undefined}>
                {has(v) ? v : ""}
              </span>
              <span className={styles.orderText}>{text}</span>
              {dup ? <span className={styles.dupTag}>{t("號碼重複了", "Number used twice")}</span> : null}
            </li>
          );
        })}
      </ol>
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

function MatchQ({ it, picked, onPick }: PickProps & { it: MatchItem }) {
  const t = translator(useLang());
  return (
    <>
      <QHead id={`q-${it.id}`} q={it.q} hint={it.hint} />
      {/* 印出來空白作答時，在線上寫代號 */}
      <ol className={styles.matchOptions} aria-hidden="true">
        {it.options.map((o, k) => (
          <li key={o}>
            <b>{LETTERS[k]}</b>
            {o}
          </li>
        ))}
      </ol>
      <dl className={styles.match}>
        {it.rows.map((row, i) => {
          const v = picked[i];
          return (
            <div key={row}>
              <dt>{row}</dt>
              <dd>
                <span className={styles.arrow} aria-hidden="true">
                  →
                </span>
                {onPick ? (
                  <select
                    className={styles.matchPick}
                    value={has(v) ? v : -1}
                    data-empty={!has(v) || undefined}
                    onChange={(e) => onPick(i, +e.target.value)}
                    aria-label={row}
                  >
                    <option value={-1}>{t("選一個…", "Choose one…")}</option>
                    {it.options.map((o, k) => (
                      <option key={o} value={k}>
                        {LETTERS[k]}　{o}
                      </option>
                    ))}
                  </select>
                ) : null}
                <span className={styles.matchPrint} aria-hidden={onPick ? true : undefined}>
                  {has(v) ? `${LETTERS[v]}　${it.options[v]}` : ""}
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
      <Answers>
        <dl className={styles.keyMatch}>
          {it.rows.map((row, i) => (
            <div key={row}>
              <dt>{row}</dt>
              <dd>
                {LETTERS[it.answer[i]]}　{it.options[it.answer[i]]}
              </dd>
            </div>
          ))}
        </dl>
      </Answers>
    </>
  );
}

/** 每一列圈一個：選一選（我／AI／一起）和自我檢核共用 */
function ChoiceTable({
  rows,
  options,
  picked,
  onPick,
  numbered,
  warnFirst = false,
}: {
  rows: string[];
  options: string[];
  picked: Record<string, number>;
  /** 沒給＝只顯示寫好的答案 */
  onPick?: (row: number, v: number) => void;
  numbered: boolean;
  /** 第一個選項（還不太會）用琥珀色 */
  warnFirst?: boolean;
}) {
  const t = translator(useLang());
  return (
    <table className={styles.checks}>
      <thead>
        <tr>
          <th scope="col">
            <span className="visually-hidden">{t("項目", "Item")}</span>
          </th>
          {options.map((l) => (
            <th key={l} scope="col">
              {l}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((c, i) => (
          <tr key={c}>
            <th scope="row">
              {numbered ? <span className={styles.checkNo}>{pad(i + 1)}</span> : null}
              {c}
            </th>
            {options.map((l, j) => {
              const on = picked[i] === j;
              if (!onPick)
                return (
                  <td key={l}>
                    <span className={styles.level} data-on={on} data-warn={(warnFirst && j === 0) || undefined}>
                      <span className={styles.levelMark} aria-hidden="true" />
                      <span className={styles.levelText}>{l}</span>
                      {on ? <span className="visually-hidden">{t("（圈了這個）", " (chosen)")}</span> : null}
                    </span>
                  </td>
                );
              return (
                <td key={l}>
                  <button
                    type="button"
                    className={styles.level}
                    data-on={on}
                    data-warn={(warnFirst && j === 0) || undefined}
                    aria-pressed={on}
                    aria-label={`${c}：${l}`}
                    onClick={() => onPick(i, on ? -1 : j)}
                  >
                    <span className={styles.levelMark} aria-hidden="true" />
                    <span className={styles.levelText}>{l}</span>
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function CardQ({
  it,
  values,
  onChange,
  bind,
  readOnly,
}: {
  it: CardItem;
  values: Record<string, string>;
  onChange: (k: string, text: string) => void;
  bind: (k: string) => (el: HTMLTextAreaElement | null) => void;
  readOnly: boolean;
}) {
  return (
    <>
      <QHead id={`q-${it.id}`} q={it.q} hint={it.hint} />
      <div className={styles.card}>
        <p className={styles.cardTitle}>{it.title}</p>
        {it.fields.map((f) => {
          const k = `${it.id}.${f.id}`;
          return (
            <div key={f.id} className={styles.cardRow}>
              {readOnly ? (
                <p className={styles.cardLabel}>{f.label}</p>
              ) : (
                <label htmlFor={`q-${k}`} className={styles.cardLabel}>
                  {f.label}
                </label>
              )}
              <div className={styles.cardField}>
                <Answer
                  id={`q-${k}`}
                  value={values[k] ?? ""}
                  onChange={(t) => onChange(k, t)}
                  lines={f.lines ?? 1}
                  placeholder={f.placeholder}
                  bind={bind(k)}
                  readOnly={readOnly}
                />
              </div>
            </div>
          );
        })}
      </div>
      {it.example ? (
        <details className={styles.example} data-print="hide">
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
      <div className={styles.videoFrame} data-print="hide">
        <iframe
          key={start ?? "first"}
          src={src}
          title={video.title}
          loading="lazy"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
      <div className={styles.videoInfo}>
        <p className={styles.videoTitle}>
          {t("影片：", "Video: ")}
          {video.title}
          <span>{t(`（${video.by}）`, ` (${video.by})`)}</span>
        </p>
        <p className={styles.videoUrl}>youtu.be/{video.youtube}</p>
        <p className={styles.marksLabel} data-print="hide">
          {t("點時間，從那一段開始播：", "Tap a time to start from there:")}
        </p>
        <ul className={styles.marks} data-print="hide">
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
