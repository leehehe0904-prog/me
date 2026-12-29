"use client";

import Image from "next/image";
import Link from "next/link";
import { localize, translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import { workBlockId } from "../util";
import type { WorkCard, WorkContent } from "./work.block";
import styles from "./WorkEntry.module.css";

type Props = { work: WorkCard; content: Pick<WorkContent, "genre" | "summary">; lang: Lang };

/** 首頁作品列表的一項。可以玩的作品有紅色按鈕，一眼就看得出來 */
export default function WorkEntry({ work, content, lang }: Props) {
  const t = translator(lang);
  const { genre, summary } = useBlock(workBlockId(work.slug), content);
  const detail = localize(lang, `/works/${work.slug}/`);

  return (
    <article className={styles.entry}>
      <Link href={detail} className={styles.media} aria-label={t(`${work.title}的介紹`, `About ${work.title}`)}>
        <Image
          src={work.cover.src}
          alt={work.cover.alt}
          placeholder="blur"
          sizes="(max-width: 760px) 100vw, 600px"
          className={styles.img}
        />
      </Link>

      <h3 className={styles.title}>
        <Link href={detail}>
          {work.title}
          {work.subtitle ? <span className={styles.subtitle}>{work.subtitle}</span> : null}
        </Link>
      </h3>
      <p className={styles.genre}>{genre}</p>
      <p className={styles.summary}>{summary}</p>
      <div className={styles.actions}>
        {!work.play ? null : work.play.external ? (
          <a href={work.play.href} className={styles.play} target="_blank" rel="noopener noreferrer">
            {work.play.label} <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <Link href={`${detail}#play-here`} className={styles.play}>
            {work.play.label}
          </Link>
        )}
        <Link href={detail} className={styles.more}>
          {t("製作過程與學習單", "How it was made")}
        </Link>
      </div>
    </article>
  );
}
