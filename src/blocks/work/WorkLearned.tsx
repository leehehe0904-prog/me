"use client";

import { translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import { workBlockId } from "../util";
import type { WorkContent } from "./work.block";
import styles from "./work.module.css";

type Props = { slug: string; content: WorkContent; lang: Lang };

export default function WorkLearned({ slug, content, lang }: Props) {
  const t = translator(lang);
  const { learned } = useBlock(workBlockId(slug), content);

  return (
    <section className={`container ${styles.block}`}>
      <h3 className={styles.blockLabel}>{t("接觸到的觀念", "Ideas I met")}</h3>
      <ul className={styles.learned}>
        {learned.map((l, i) => (
          <li key={i} data-reveal>
            {l}
          </li>
        ))}
      </ul>
    </section>
  );
}
