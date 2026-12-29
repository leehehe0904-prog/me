"use client";

import page from "@/components/page.module.css";
import { translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import type { Honors as Content } from "./report.block";
import styles from "./report.module.css";

export default function Honors({ content, lang }: { content: Content; lang: Lang }) {
  const { honors } = useBlock("report.honors", content);
  if (!honors.length) return null;
  return (
    <>
      <h3 className={page.subhead}>{translator(lang)("獲獎與參賽", "Awards and competitions")}</h3>
      <ul className={styles.tools}>
        {honors.map((h, i) => (
          <li key={i}>
            <span className={styles.toolName}>{h.date}</span>
            <span className={styles.toolUse}>
              {h.title}
              {h.note ? ` (${h.note})` : null}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
