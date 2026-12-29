"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import page from "@/components/page.module.css";
import PortableText from "@/components/PortableText";
import { getPsychology } from "@/content/learning";
import { CMS_URL, fetchArticles, type Article } from "@/lib/cms";
import { localize, translator, type Lang } from "@/lib/i18n";
import styles from "./article.module.css";

/** 一篇文章：/articles/?slug=xxx。文章隨時會增加，所以不預先產生頁面，打開時才讀 */
export default function ArticleView({ lang }: { lang: Lang }) {
  const t = translator(lang);
  const slug = useSearchParams().get("slug");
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

  const article = articles?.find((a) => a.slug === slug);
  const unit = getPsychology(lang).find((u) => u.id === article?.topic);

  return (
    <article className={`container ${page.page} ${page.head}`}>
      <Link href={localize(lang, "/#psychology")} className={page.back}>
        <span aria-hidden="true">←</span> {t("心理學課程", "Psychology course")}
      </Link>
      {article ? (
        <>
          <title>{article.title}</title>
          <header className={styles.head}>
            {unit ? <p className={styles.unit}>{unit.title}</p> : null}
            <h1>{article.title}</h1>
            {article.publishedAt ? (
              <time dateTime={article.publishedAt}>
                {new Date(article.publishedAt).toLocaleDateString(t("zh-TW", "en-US"), { dateStyle: "long" })}
              </time>
            ) : null}
          </header>
          <div className={styles.body} lang="zh-Hant-TW">
            <PortableText blocks={article.content} />
          </div>
        </>
      ) : (
        <p className={styles.state} role="status">
          {failed
            ? t("文章讀不到，請稍後重新整理。", "The article couldn't be loaded. Please refresh in a little while.")
            : articles
              ? t("找不到這篇文章，可能已經下架了。", "This article can't be found. It may have been taken down.")
              : t("讀取中…", "Loading…")}
        </p>
      )}
    </article>
  );
}
