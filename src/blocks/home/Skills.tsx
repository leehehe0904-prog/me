"use client";

import { useBlock } from "../useBlock";
import type { Skills as Content } from "./skills.block";
import styles from "./skills.module.css";

export default function Skills({ content }: { content: Content }) {
  const { items } = useBlock("home.skills", content);
  return (
    <dl className={styles.topics} data-reveal>
      {items.map((x, i) => (
        <div key={i}>
          <dt>{x.name}</dt>
          <dd>{x.body}</dd>
        </div>
      ))}
    </dl>
  );
}
