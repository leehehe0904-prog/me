"use client";

import { translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import type { Challenges as Content } from "./report.block";
import styles from "./report.module.css";

export default function Challenges({ content, lang }: { content: Content; lang: Lang }) {
  const t = translator(lang);
  const { challenges } = useBlock("report.challenges", content);
  return (
    <ul className={styles.challenges}>
      {challenges.map((c, i) => (
        <li key={i}>
          <p className={styles.chMeta}>
            {c.title}
            {c.example ? (
              <small>
                {t("例：", "Example: ")}
                {c.example}
              </small>
            ) : null}
          </p>
          <dl className={styles.chGrid}>
            <div>
              <dt>{t("遇到的困境", "The problem")}</dt>
              <dd>{c.problem}</dd>
            </div>
            <div>
              <dt>{t("怎麼面對", "What we do")}</dt>
              <dd>{c.approach}</dd>
            </div>
            <div className={styles.chLearned}>
              <dt>{t("想養成的習慣", "The habit to build")}</dt>
              <dd>{c.habit}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}
