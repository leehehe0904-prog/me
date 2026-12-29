"use client";

import type { Status } from "@/content/report";
import type { Future } from "../home/future.block";
import { useBlock } from "../useBlock";
import { delay, pad } from "../util";
import styles from "./report.module.css";

type Props = { content: Future; statusLabel: Record<Status, string> };

/** 接下來的目標：和首頁的「未來規劃」是同一個區塊 */
export default function NextGoals({ content, statusLabel }: Props) {
  const { goals } = useBlock("home.future", content);
  return (
    <ol className={styles.goalList}>
      {goals.map((g, i) => (
        <li key={i} data-reveal style={delay(i * 0.05)}>
          <span className={styles.goalNo}>{pad(i + 1)}</span>
          <div className={styles.goalText}>
            <p className={styles.goal}>{g.goal}</p>
            {g.note ? <p className={styles.evidence}>{g.note}</p> : null}
          </div>
          <span className={styles.pill} data-status={g.status}>
            {statusLabel[g.status]}
          </span>
        </li>
      ))}
    </ol>
  );
}
