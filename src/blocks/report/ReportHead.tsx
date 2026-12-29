"use client";

import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import { localize, translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import type { Cover } from "./report.block";
import styles from "./report.module.css";

export default function ReportHead({ content, mode, lang }: { content: Cover; mode: string; lang: Lang }) {
  const t = translator(lang);
  const { summary, student, term, from, to, updated } = useBlock("report.cover", content);
  const meta = [
    [t("學生", "Student"), student],
    [t("期間", "Period"), `${from} – ${to}`],
    [t("學習方式", "How I learn"), mode],
    [t("最後更新", "Last updated"), updated],
  ];

  return (
    <header className={`container ${styles.head}`}>
      <Link href={localize(lang, "/")} className={styles.back}>
        <span aria-hidden="true">←</span> {t("回到首頁", "Back to home")}
      </Link>

      <div className={styles.headGrid}>
        <div>
          <p className={styles.kicker}>
            <span className={styles.accent}>{t("學習報告", "Learning report")}</span>
            <span>{term}</span>
          </p>
          <h1 className={styles.title}>
            {t("這一季的", "What I learned")}
            <br />
            {t("學習紀錄。", "this season.")}
          </h1>
          <p className={styles.summary}>{summary}</p>
        </div>

        <div className={styles.metaBox}>
          <dl className={styles.meta}>
            {meta.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <PrintButton className={styles.print} />
        </div>
      </div>
    </header>
  );
}
