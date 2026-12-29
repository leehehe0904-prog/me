"use client";

import { useBlock } from "../useBlock";
import type { Tools as Content } from "./report.block";
import styles from "./report.module.css";

export default function Tools({ content }: { content: Content }) {
  const { tools } = useBlock("report.tools", content);
  return (
    <ul className={styles.tools}>
      {tools.map((x, i) => (
        <li key={i}>
          <span className={styles.toolName}>{x.name}</span>
          <span className={styles.toolUse}>{x.usedIn}</span>
        </li>
      ))}
    </ul>
  );
}
