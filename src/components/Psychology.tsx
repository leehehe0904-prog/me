"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getPsychology } from "@/content/learning";
import { CMS_URL, fetchArticles, type Article } from "@/lib/cms";
import { localize, translator } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";
import styles from "./Psychology.module.css";

/** 心理學課程：四個單元，文章由老師在後台（EmDash）發布，打開網頁時讀進來 */
export default function Psychology() {
  const lang = useLang();
  const t = translator(lang);
  const [articles, setArticles] = useState<Article[] | null>(CMS_URL ? null : []);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!CMS_URL) return;
    let live = true;
    fetchArticles().then(
      (a) => live && setArticles(a),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, []);

  return (
    <ol className={styles.units}>
      {getPsychology(lang).map((u, i) => {
        const list = articles?.filter((a) => a.topic === u.id) ?? [];
        return (
          <li key={u.id} className={styles.unit}>
            <p className={styles.no}>{i + 1}</p>
            <h4>{u.title}</h4>
            <p className={styles.sub}>{u.sub}</p>
            {list.length ? (
              <ul className={styles.articles}>
                {list.map((a) => (
                  <li key={a.slug}>
                    <Link href={localize(lang, `/articles/?slug=${encodeURIComponent(a.slug)}`)}>
                      {a.title} <span aria-hidden="true">→</span>
                    </Link>
                    {a.excerpt ? <p>{a.excerpt}</p> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.empty}>
                {failed
                  ? t("文章讀不到，請稍後重新整理。", "The articles couldn't be loaded. Please refresh in a little while.")
                  : articles
                    ? t("心理學老師準備中", "Being prepared by the psychology teacher")
                    : t("讀取中…", "Loading…")}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
