"use client";

import type { Status } from "@/content/report";
import { useBlock } from "../useBlock";
import { delay } from "../util";
import type { OwnGoals as Content } from "./report.block";
import styles from "./report.module.css";

type Props = { content: Content; statusLabel: Record<Status, string> };

export default function OwnGoals({ content, statusLabel }: Props) {
  const { goals } = useBlock("report.goals", content);
  return (
    <ol className={styles.ownGoals}>
      {goals.map((g, i) => (
        <li key={i} data-status={g.status} data-reveal style={delay(i * 0.05)}>
          <p className={styles.when}>{g.when}</p>
          <p className={styles.ownGoal}>{g.goal}</p>
          <p className={styles.ownNote}>
            <span className={styles.mark} aria-hidden="true" />
            {[statusLabel[g.status], g.note].filter(Boolean).join(" · ")}
          </p>
        </li>
      ))}
    </ol>
  );
}
