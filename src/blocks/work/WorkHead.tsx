"use client";

import Link from "next/link";
import { localize, translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import { delay, pad, workBlockId } from "../util";
import type { WorkCard, WorkContent } from "./work.block";
import styles from "./work.module.css";

type Props = {
  work: WorkCard;
  content: WorkContent;
  lang: Lang;
  /** 總共有幾款作品 */
  total: number;
};

export default function WorkHead({ work, content, lang, total }: Props) {
  const t = translator(lang);
  const { genre, summary, tech, platform } = useBlock(workBlockId(work.slug), content);

  return (
    <header className={`container ${styles.head}`}>
      <Link href={localize(lang, "/#works")} className={styles.back}>
        <span aria-hidden="true">←</span> {t("所有作品", "All games")}
      </Link>

      <div className={styles.headGrid}>
        <div data-reveal>
          <p className={styles.kicker}>
            <span className={styles.idx}>
              {work.index} / {pad(total)}
            </span>
            <span>{genre}</span>
          </p>
          <h1 className={styles.title}>
            {work.title}
            {work.subtitle ? <span className={styles.subtitle}>{work.subtitle}</span> : null}
          </h1>
          <p className={styles.summary}>{summary}</p>
        </div>

        <aside className={styles.metaBox} data-reveal style={delay(0.1)}>
          <dl className={styles.meta}>
            <div>
              <dt>{t("年份", "Year")}</dt>
              <dd>{work.year}</dd>
            </div>
            <div>
              <dt>{t("平台", "Platform")}</dt>
              <dd>{platform}</dd>
            </div>
            <div>
              <dt>{t("技術", "Built with")}</dt>
              <dd>{tech.join(t("、", ", "))}</dd>
            </div>
            {work.making ? (
              <div>
                <dt>{t("製作", "Made")}</dt>
                <dd>{work.making}</dd>
              </div>
            ) : null}
          </dl>
          {!work.play ? null : work.play.external ? (
            <>
              <a href={work.play.href} className={styles.play} target="_blank" rel="noopener noreferrer">
                {work.play.label} <span aria-hidden="true">↗</span>
              </a>
              {work.play.note ? <p className={styles.note}>{work.play.note}</p> : null}
            </>
          ) : (
            <a href="#play-here" className={styles.play}>
              {work.play.label} <span aria-hidden="true">↓</span>
            </a>
          )}
        </aside>
      </div>
    </header>
  );
}
