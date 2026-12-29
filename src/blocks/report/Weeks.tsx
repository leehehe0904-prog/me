"use client";

import { translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import { delay } from "../util";
import type { Weeks as Content } from "./report.block";
import styles from "./report.module.css";

export default function Weeks({ content, lang }: { content: Content; lang: Lang }) {
  const t = translator(lang);
  const { weeks } = useBlock("report.weeks", content);
  return (
    <ol className={styles.weeks}>
      {weeks.map((w, i) => (
        <li key={i} data-reveal style={delay(i * 0.05)}>
          <p className={styles.weekNo}>
            {t(`第 ${i + 1} 週`, `Week ${i + 1}`)}
            <time>{w.date}</time>
          </p>
          <div className={styles.weekBody}>
            <h4>{w.title}</h4>
            <p>{w.body}</p>
          </div>
          <ul className={styles.concepts} aria-label={t("這週接觸到的概念", "Ideas met this week")}>
            {w.concepts.map((c, n) => (
              <li key={n}>{c}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

/** 成果數字裡的「里程碑」：跟著課程進度的週數 */
export function WeekCount({ content }: { content: Content }) {
  return useBlock("report.weeks", content).weeks.length;
}
