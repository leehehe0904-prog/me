"use client";

import SectionHead from "@/components/SectionHead";
import { translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import type { About as Content } from "./about.block";
import styles from "./about.module.css";
import section from "./section.module.css";

export default function About({ content, lang }: { content: Content; lang: Lang }) {
  const { lead, topics, card } = useBlock("home.about", content);

  return (
    <section id="about" className={section.section}>
      <div className="container">
        <SectionHead title={translator(lang)("關於我", "About me")} />
        <div className={styles.aboutGrid}>
          <dl className={styles.card}>
            {card.map((row, i) => (
              <div key={i}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
          <div>
            <p className={styles.lead}>
              {lead}
            </p>
            {topics.length ? (
              <dl className={styles.topics}>
                {topics.map((x, i) => (
                  <div key={i}>
                    <dt>{x.title}</dt>
                    <dd>{x.body}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
