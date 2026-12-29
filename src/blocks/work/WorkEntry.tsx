"use client";

import Image from "next/image";
import Link from "next/link";
import { localize, translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import { workBlockId } from "../util";
import type { WorkCard, WorkContent } from "./work.block";
import styles from "./WorkEntry.module.css";

/** 首頁作品列表的一項 */
type Props = {
  work: WorkCard;
  content: Pick<WorkContent, "genre" | "summary" | "tech">;
  lang: Lang;
  flip?: boolean;
};

export default function WorkEntry({ work, content, lang, flip = false }: Props) {
  const t = translator(lang);
  const { genre, summary, tech } = useBlock(workBlockId(work.slug), content);
  const detail = localize(lang, `/works/${work.slug}/`);

  return (
    <article className={styles.entry} data-flip={flip} data-reveal>
      <Link href={detail} className={styles.media} aria-label={t(`${work.title}的介紹`, `About ${work.title}`)}>
        <Image
          src={work.cover.src}
          alt={work.cover.alt}
          placeholder="blur"
          sizes="(max-width: 900px) 100vw, 720px"
          className={styles.img}
        />
        <span className={styles.index}>{work.index}</span>
      </Link>

      <div className={styles.body}>
        <p className={styles.meta}>
          <span>{genre}</span>
          <span aria-hidden="true">／</span>
          <span>{work.year}</span>
        </p>
        <h3 className={styles.title}>
          <Link href={detail}>
            {work.title}
            {work.subtitle ? <span className={styles.subtitle}>{work.subtitle}</span> : null}
          </Link>
        </h3>
        <p className={styles.summary}>{summary}</p>
        <ul className={styles.tech} aria-label={t("使用技術", "Built with")}>
          {tech.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
        <div className={styles.actions}>
          <Link href={detail} className={styles.primary}>
            {t("製作過程與學習單", "How it was made")} <span aria-hidden="true">→</span>
          </Link>
          {!work.play ? null : work.play.external ? (
            <a href={work.play.href} className={styles.secondary} target="_blank" rel="noopener noreferrer">
              {work.play.label} <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <Link href={`${detail}#play-here`} className={styles.secondary}>
              {work.play.label} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
