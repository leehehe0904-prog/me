"use client";

import Link from "next/link";
import page from "@/components/page.module.css";
import { localize, translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import { workBlockId } from "../util";
import type { WorkCard, WorkContent } from "./work.block";
import styles from "./work.module.css";

type Props = { work: WorkCard; content: WorkContent; lang: Lang };

/** 作品頁最上面：名稱、一句話介紹、基本資料。能在本站玩的，遊戲就接在這下面 */
export default function WorkHead({ work, content, lang }: Props) {
  const t = translator(lang);
  const { genre, summary, tech, platform } = useBlock(workBlockId(work.slug), content);
  const meta = [
    [t("年份", "Year"), work.year],
    [t("平台", "Platform"), platform],
    [t("技術", "Built with"), tech.join(t("、", ", "))],
    [t("製作", "Made"), work.making],
  ];

  return (
    <header className={`container ${page.head}`}>
      <Link href={localize(lang, "/#works")} className={page.back}>
        <span aria-hidden="true">←</span> {t("所有作品", "All work")}
      </Link>

      <div className={page.headGrid}>
        <div>
          <h1 className={page.title}>
            {work.title}
            {work.subtitle ? <span className={styles.subtitle}>{work.subtitle}</span> : null}
          </h1>
          <p className={styles.genre}>{genre}</p>
          <p className={page.summary}>{summary}</p>
          {work.play?.external ? (
            <div className={styles.playRow}>
              <a href={work.play.href} className={styles.play} target="_blank" rel="noopener noreferrer">
                {work.play.label} <span aria-hidden="true">↗</span>
              </a>
              {work.play.note ? <p>{work.play.note}</p> : null}
            </div>
          ) : null}
        </div>

        <dl className={page.meta}>
          {meta.map(([label, value]) =>
            value ? (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ) : null,
          )}
        </dl>
      </div>
    </header>
  );
}
