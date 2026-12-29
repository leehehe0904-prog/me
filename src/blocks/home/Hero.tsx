"use client";

import Image from "next/image";
import Link from "next/link";
import Seal from "@/components/Seal";
import type { Work } from "@/content/works";
import { localize, translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import { delay } from "../util";
import type { Hero as Content } from "./hero.block";
import styles from "./hero.module.css";

type Props = { content: Content; lang: Lang; name: string; photos: Pick<Work, "slug" | "title" | "cover">[] };

export default function Hero({ content, lang, name, photos }: Props) {
  const t = translator(lang);
  const { line, doing, accent } = useBlock("home.hero", content);
  const shotClass = [styles.shotA, styles.shotB, styles.shotC];

  return (
    <section className={styles.hero} data-lang={lang}>
      <div className={`container ${styles.heroGrid}`}>
        <div>
          <h1 className={styles.heroName} data-reveal>
            {name}
          </h1>
          <p className={styles.heroLine} data-reveal style={delay(0.05)}>
            {line}
            <br />
            {doing}
            <em>{accent}</em>
            {t("。", ".")}
          </p>
          <div className={styles.heroActions} data-reveal style={delay(0.1)}>
            <Link href={localize(lang, "/#works")} className={styles.btnPrimary}>
              {t("看作品", "See the games")} <span aria-hidden="true">↓</span>
            </Link>
            <Link href={localize(lang, "/#about")} className={styles.btnText}>
              {t("認識我", "About me")}
            </Link>
          </div>
        </div>

        <div className={styles.heroArt} aria-hidden="true">
          {photos.map((w, i) => (
            <figure key={w.slug} className={`${styles.shot} ${shotClass[i]}`}>
              <Image
                src={w.cover.src}
                alt=""
                placeholder="blur"
                priority={i === 0}
                sizes="(max-width: 900px) 80vw, 520px"
              />
              <figcaption>{w.title}</figcaption>
            </figure>
          ))}
          <span className={styles.stamp}>
            <Seal size={84} />
          </span>
        </div>
      </div>
    </section>
  );
}
