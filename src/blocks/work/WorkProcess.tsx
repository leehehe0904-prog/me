"use client";

import { useBlock } from "../useBlock";
import { workBlockId } from "../util";
import type { WorkContent } from "./work.block";
import styles from "./work.module.css";

export default function WorkProcess({ slug, content }: { slug: string; content: WorkContent }) {
  const { process } = useBlock(workBlockId(slug), content);

  return (
    <ol className={styles.process}>
      {process.map((p, n) => (
        <li key={n}>
          <h3>{p.title}</h3>
          <p>{p.body}</p>
        </li>
      ))}
    </ol>
  );
}
