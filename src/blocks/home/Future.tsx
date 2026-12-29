"use client";

import SectionHead from "@/components/SectionHead";
import type { Status } from "@/content/report";
import { translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import type { Future as Content } from "./future.block";
import styles from "./future.module.css";
import section from "./section.module.css";

type Props = { content: Content; lang: Lang; statusLabel: Record<Status, string> };

export default function Future({ content, lang, statusLabel }: Props) {
  const { dream, goals } = useBlock("home.future", content);
  return (
    <section id="future" className={`${section.section} ${section.sunken}`}>
      <div className="container">
        <SectionHead title={translator(lang)("未來規劃", "What's next")} />
        <div className={styles.grid}>
          <p className={styles.dream}>{dream}</p>
          <ul className={styles.goals}>
            {goals.map((g, i) => (
              <li key={i}>
                <div>
                  <h3>{g.goal}</h3>
                  {g.note ? <p>{g.note}</p> : null}
                </div>
                <span data-status={g.status}>{statusLabel[g.status]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
