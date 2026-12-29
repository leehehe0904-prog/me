"use client";

import Seal from "@/components/Seal";
import SectionHead from "@/components/SectionHead";
import { translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import type { About as Content } from "./about.block";
import styles from "./about.module.css";
import section from "./section.module.css";

export default function About({ content, lang, name }: { content: Content; lang: Lang; name: string }) {
  const { lead, topics, card } = useBlock("home.about", content);

  return (
    <section id="about" className={section.section}>
      <div className="container">
        <SectionHead title={translator(lang)("關於我", "About me")} />
        <div className={styles.aboutGrid}>
          <aside className={styles.card} data-reveal>
            <div className={styles.cardTop}>
              <Seal size={56} />
              <p className={styles.cardName}>{name}</p>
            </div>
            <dl className={styles.cardList}>
              {card.map((row, i) => (
                <div key={i}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
          <div>
            <p className={styles.lead} data-reveal>
              {lead}
            </p>
            {topics.length ? (
              <dl className={styles.topics}>
                {topics.map((x, i) => (
                  <div key={i} data-reveal>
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
