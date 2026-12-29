"use client";

import { translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import { delay } from "../util";
import type { Level as Content } from "./report.block";
import styles from "./report.module.css";

export default function Level({ content, lang }: { content: Content; lang: Lang }) {
  const t = translator(lang);
  const { can, practicing } = useBlock("report.level", content);
  const columns = [
    { kind: "can", title: t("做得到", "Can do"), items: can },
    { kind: "practicing", title: t("還在練習", "Still practising"), items: practicing },
  ];
  return (
    <div className={styles.level}>
      {columns.map((c, i) => (
        <div key={c.kind} data-reveal style={delay(i * 0.05)}>
          <p className={styles.levelHead} data-kind={c.kind}>
            {c.title}
          </p>
          <ul>
            {c.items.map((x, n) => (
              <li key={n}>{x}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
