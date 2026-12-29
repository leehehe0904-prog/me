"use client";

import { useBlock } from "../useBlock";
import { workBlockId } from "../util";
import type { WorkContent } from "./work.block";
import styles from "./work.module.css";

export default function WorkLearned({ slug, content }: { slug: string; content: WorkContent }) {
  const { learned } = useBlock(workBlockId(slug), content);

  return (
    <ul className={styles.learned}>
      {learned.map((l, i) => (
        <li key={i}>{l}</li>
      ))}
    </ul>
  );
}
