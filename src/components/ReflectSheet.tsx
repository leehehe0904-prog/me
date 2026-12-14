"use client";

import Image from "next/image";
import { useLayoutEffect, useMemo, useRef, useSyncExternalStore } from "react";
import type { Prompt, Reflect } from "@/content/reflect";
import styles from "./ReflectSheet.module.css";

/**
 * 心得單的作答區：直接在網頁上打字，每打一個字就存進這台電腦的瀏覽器（localStorage），
 * 下次打開還在；列印時作答欄會換成印得出來的文字與橫線。
 */

type Saved = {
  name?: string;
  date?: string;
  /** 每一題的作答，用題目的 id 對應 */
  a?: Record<string, string>;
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

export default function ReflectSheet({ sheet, defaultName }: { sheet: Reflect; defaultName: string }) {
  const key = sheet.storageKey;
  // 伺服器上（靜態輸出時）沒有 localStorage：先畫空白，到瀏覽器再讀出來
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const data = useMemo<Saved>(() => {
    if (!raw) return {};
    try {
      return JSON.parse(raw) as Saved;
    } catch {
      return {};
    }
  }, [raw]);

  const save = (patch: Partial<Saved>) => saveSheet(key, { ...data, ...patch });
  const setAnswer = (id: string, text: string) => save({ a: { ...data.a, [id]: text } });

  const areas = useRef(new Map<string, HTMLTextAreaElement>());
  const addStarter = (id: string, starter: string) => {
    const cur = data.a?.[id] ?? "";
    const next = cur.trim() ? `${cur.replace(/\s+$/, "")}\n${starter}` : starter;
    setAnswer(id, next);
    requestAnimationFrame(() => {
      const el = areas.current.get(id);
      if (!el) return;
      el.focus();
      el.setSelectionRange(next.length, next.length);
    });
  };

  const clear = () => {
    if (window.confirm("確定要清除這張心得單的所有內容嗎？清除以後沒辦法復原。")) write(key, null);
  };

  const all = sheet.parts.flatMap((p) => p.prompts ?? []);
  // 進度只算學生要寫的題目，「老師的話」不算
  const mine = sheet.parts.filter((p) => p.id !== "teacher").flatMap((p) => p.prompts ?? []);
  const answered = mine.filter((q) => (data.a?.[q.id] ?? "").trim()).length;
  const words = mine.reduce((n, q) => n + count(data.a?.[q.id] ?? ""), 0);
  const numbers = new Map(all.map((q, i) => [q.id, i + 1]));

  return (
    <div className={styles.sheet}>
      <div className={styles.who}>
        <label className={styles.whoField}>
          <span>姓名</span>
          <input
            type="text"
            value={data.name ?? defaultName}
            onChange={(e) => save({ name: e.target.value })}
            autoComplete="off"
          />
        </label>
        <label className={styles.whoField}>
          <span>日期</span>
          <input type="date" value={data.date ?? ""} onChange={(e) => save({ date: e.target.value })} />
        </label>
        <p className={styles.whoLesson}>
          <span>範圍</span>
          {sheet.lesson}
        </p>
      </div>

      <div className={styles.status} data-print="hide" aria-live="polite">
        {raw === null ? (
          <span>讀取中…</span>
        ) : (
          <>
            <span className={styles.dot} data-on={!!data.at} aria-hidden="true" />
            <span>
              {data.at
                ? `已自動存在這台電腦的瀏覽器裡 · ${new Date(data.at).toLocaleString("zh-TW", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}`
                : "還沒開始寫。打字就會自動儲存在這台電腦的瀏覽器裡"}
            </span>
            <span className={styles.progress}>
              已寫 {answered} / {mine.length} 題 · {words} 字
            </span>
            {data.at ? (
              <button type="button" className={styles.clear} onClick={clear}>
                清除重填
              </button>
            ) : null}
          </>
        )}
      </div>

      {sheet.parts.map((part) => (
        <section key={part.id} className={styles.part} aria-labelledby={`part-${part.id}`}>
          <header className={styles.partHead}>
            <span className={styles.partNo}>{part.no}</span>
            <h2 id={`part-${part.id}`} className={styles.partTitle}>
              {part.title}
            </h2>
            {part.lead ? <p className={styles.partLead}>{part.lead}</p> : null}
          </header>

          {part.prompts?.map((q) => {
            return (
              <Question
                key={q.id}
                no={numbers.get(q.id) ?? 0}
                q={q}
                value={data.a?.[q.id] ?? ""}
                onChange={(t) => setAnswer(q.id, t)}
                onStarter={(s) => addStarter(q.id, s)}
                bind={(el) => {
                  if (el) areas.current.set(q.id, el);
                  else areas.current.delete(q.id);
                }}
                teacher={part.id === "teacher"}
              />
            );
          })}

          {part.checks ? (
            <table className={styles.checks}>
              <thead>
                <tr>
                  <th scope="col">
                    <span className="visually-hidden">句子</span>
                  </th>
                  {sheet.levels.map((l) => (
                    <th key={l} scope="col">
                      {l}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {part.checks.map((c, i) => (
                  <tr key={c}>
                    <th scope="row">
                      <span className={styles.checkNo}>{pad(i + 1)}</span>
                      {c}
                    </th>
                    {sheet.levels.map((l, j) => {
                      const on = data.c?.[i] === j;
                      return (
                        <td key={l}>
                          <button
                            type="button"
                            className={styles.level}
                            data-on={on}
                            data-level={j}
                            aria-pressed={on}
                            aria-label={`${c}：${l}`}
                            onClick={() => save({ c: { ...data.c, [i]: on ? -1 : j } })}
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
          ) : null}
        </section>
      ))}
    </div>
  );
}

function Question({
  no,
  q,
  value,
  onChange,
  onStarter,
  bind,
  teacher,
}: {
  no: number;
  q: Prompt;
  value: string;
  onChange: (text: string) => void;
  onStarter: (starter: string) => void;
  bind: (el: HTMLTextAreaElement | null) => void;
  teacher: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const lines = q.lines ?? 3;
  // 作答欄跟著字數長高，不用捲動
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  const id = `q-${q.id}`;
  return (
    <div className={styles.q} data-teacher={teacher || undefined}>
      <div className={styles.qNo} aria-hidden="true">
        {pad(no)}
      </div>
      <div className={styles.qBody}>
        <div className={styles.qTop} data-shot={!!q.shot || undefined}>
          <div>
            <label htmlFor={id} className={styles.qText}>
              {q.q}
            </label>
            {q.hint ? (
              <p className={styles.hint}>
                <span className={styles.hintTag}>提示</span>
                {q.hint}
              </p>
            ) : null}
          </div>
          {q.shot ? (
            <figure className={styles.shot}>
              <Image src={q.shot.src} alt={q.shot.alt} placeholder="blur" sizes="(max-width: 760px) 100vw, 260px" />
              <figcaption>{q.shot.caption}</figcaption>
            </figure>
          ) : null}
        </div>

        {q.starters?.length ? (
          <div className={styles.starters} data-print="hide">
            <span className={styles.startersLabel}>句子開頭</span>
            {q.starters.map((s) => (
              <button key={s} type="button" className={styles.starter} onClick={() => onStarter(s)}>
                {s}…
              </button>
            ))}
          </div>
        ) : null}

        <textarea
          id={id}
          ref={(el) => {
            ref.current = el;
            bind(el);
          }}
          className={styles.answer}
          style={{ "--lines": lines } as React.CSSProperties}
          rows={lines}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={teacher ? "老師寫在這裡" : "寫在這裡"}
          spellCheck={false}
        />
        {/* 列印用：textarea 印不出超過框的字，改印這一份 */}
        <div className={styles.printAnswer} style={{ "--lines": lines } as React.CSSProperties} aria-hidden="true">
          {value}
        </div>
        <p className={styles.count} data-print="hide">
          {count(value)} 字
        </p>
      </div>
    </div>
  );
}
