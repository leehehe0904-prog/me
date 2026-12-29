"use client";

import { useBlock } from "../useBlock";
import type { Words as Content } from "./report.block";
import styles from "./report.module.css";

export default function Words({ content }: { content: Content }) {
  const { words } = useBlock("report.words", content);
  return (
    <div className={styles.quotes}>
      {words.map((q, i) => (
        <figure key={i} className={styles.quote} data-size={i === 0 ? "lg" : "sm"} data-reveal>
          <blockquote>
            <p>{q.quote}</p>
          </blockquote>
          {q.source ? <figcaption>{q.source}</figcaption> : null}
        </figure>
      ))}
    </div>
  );
}
