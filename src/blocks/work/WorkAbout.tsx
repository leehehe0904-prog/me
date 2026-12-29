"use client";

import type { Shot } from "@/content/works";
import { translator, type Lang } from "@/lib/i18n";
import BlockPicture from "../BlockPicture";
import { useBlock } from "../useBlock";
import { delay, pad, workBlockId } from "../util";
import type { WorkContent } from "./work.block";
import styles from "./work.module.css";

type Props = {
  slug: string;
  content: WorkContent;
  shots: Record<string, Shot>;
  lang: Lang;
};

/** 遊戲簡介：介紹、亮點、畫面、操作方式 */
export default function WorkAbout({ slug, content, shots, lang }: Props) {
  const t = translator(lang);
  const { intro, features, gallery, controls } = useBlock(workBlockId(slug), content);

  return (
    <>
      <section className={`container ${styles.block}`}>
        <h3 className={styles.blockLabel}>{t("關於這款遊戲", "What it is")}</h3>
        <div className={styles.intro}>
          {intro.map((p, n) => (
            <p key={n} data-reveal>
              {p}
            </p>
          ))}
        </div>
      </section>

      <section className={`container ${styles.block}`}>
        <h3 className={styles.blockLabel}>{t("亮點", "Highlights")}</h3>
        <ol className={styles.features}>
          {features.map((f, n) => (
            <li key={n} data-reveal style={delay((n % 3) * 0.06)}>
              <span className={styles.fNo}>{pad(n + 1)}</span>
              <h4>{f.title}</h4>
              <p>{f.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {gallery.length > 0 ? (
        <section className={`container ${styles.block}`}>
          <h3 className={styles.blockLabel}>{t("畫面", "Screenshots")}</h3>
          <div className={styles.gallery} data-count={gallery.length}>
            {gallery.map((g, n) => (
              <figure key={n} data-reveal>
                <BlockPicture
                  picture={g.picture}
                  shots={shots}
                  alt={g.caption}
                  sizes="(max-width: 900px) 100vw, 620px"
                />
                {g.caption ? <figcaption>{g.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <section className={`container ${styles.block}`}>
        <h3 className={styles.blockLabel}>{t("操作方式", "Controls")}</h3>
        <dl className={styles.controls} data-reveal>
          {controls.map((c, i) => (
            <div key={i}>
              <dt>
                {c.keys.split(" / ").map((alt, n) => (
                  <span key={alt} className={styles.keyGroup}>
                    {n > 0 ? <span className={styles.slash}>/</span> : null}
                    {/* 「W A S D」這種單一字母的組合拆成一顆一顆按鍵 */}
                    {(/^(\w )+\w$/.test(alt) ? alt.split(" ") : [alt]).map((k) => (
                      <kbd key={k}>{k}</kbd>
                    ))}
                  </span>
                ))}
              </dt>
              <dd>{c.action}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
