"use client";

import Link from "next/link";
import page from "@/components/page.module.css";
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
    <header className={`container ${page.head}`}>
      <Link href={localize(lang, "/#learning")} className={page.back}>
        <span aria-hidden="true">←</span> {t("學習成果", "What I've learned")}
      </Link>

      <div className={page.headGrid}>
        <div>
          <h1 className={page.title}>{t("學習報告", "Learning report")}</h1>
          <p className={styles.term}>{term}</p>
          <p className={page.summary}>{summary}</p>
        </div>

        <div>
          <dl className={page.meta}>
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
