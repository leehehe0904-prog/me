"use client";

import { translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import { pad, workBlockId } from "../util";
import type { WorkContent } from "./work.block";
import styles from "./work.module.css";

type Props = { slug: string; content: WorkContent; lang: Lang };

export default function WorkProcess({ slug, content, lang }: Props) {
  const t = translator(lang);
  const { process } = useBlock(workBlockId(slug), content);

  return (
    <section className={`container ${styles.block}`}>
      <h3 className={styles.blockLabel}>{t("一步一步", "Step by step")}</h3>
      <ol className={styles.process}>
        {process.map((p, n) => (
          <li key={n} data-reveal>
            <span className={styles.fNo}>{pad(n + 1)}</span>
            <div>
              <h4>{p.title}</h4>
              <p>{p.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
