import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PrintButton from "@/components/PrintButton";
import ReflectSheet from "@/components/ReflectSheet";
import { profile } from "@/content/profile";
import { getReflect, reflections } from "@/content/reflect";
import { getWork } from "@/content/works";
import styles from "./reflect.module.css";

export const dynamicParams = false;

// 只有寫了心得單的作品才有這一頁（由下往上產生 [slug]）
export function generateStaticParams() {
  return reflections.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata(props: PageProps<"/works/[slug]/reflect">): Promise<Metadata> {
  const { slug } = await props.params;
  const sheet = getReflect(slug);
  if (!sheet) return {};
  return { title: sheet.title, description: `${sheet.lesson}：上課時一起填的引導問題與心得。` };
}

export default async function ReflectPage(props: PageProps<"/works/[slug]/reflect">) {
  const { slug } = await props.params;
  const sheet = getReflect(slug);
  const work = getWork(slug);
  if (!sheet || !work) notFound();

  return (
    <article className={styles.page} style={{ "--tone": work.tone } as React.CSSProperties}>
      <header className={`container ${styles.head}`}>
        <Link href={`/works/${work.slug}/#reflect`} className={styles.back}>
          <span aria-hidden="true">←</span> 回到〈{work.title}〉
        </Link>

        <div className={styles.headGrid}>
          <div>
            <p className={styles.kicker}>
              <span className={styles.accent}>心得單</span>
              <span>{work.title}</span>
            </p>
            <h1 className={styles.title}>
              想一想，
              <br />
              寫下來。
            </h1>
            <p className={styles.summary}>{sheet.intro}</p>
          </div>

          <aside className={styles.metaBox} data-print="hide">
            {/* 已經填好的心得單只顯示答案，不需要作答說明 */}
            {sheet.answers ? null : (
              <ol className={styles.how}>
                <li>
                  <b>讀題目和提示</b>，先用說的回答老師。
                </li>
                <li>
                  <b>排順序、連連看用選的</b>；要寫字的題目，卡住就點「句子開頭」再接著寫。
                </li>
                <li>
                  <b>不用按儲存</b>：打的字會自動存在這台電腦的瀏覽器裡。
                </li>
                <li>
                  <b>寫完印出來</b>，或存成 PDF 放進學習檔案。
                </li>
              </ol>
            )}
            <PrintButton className={styles.print} />
          </aside>
        </div>
      </header>

      <div className="container">
        <div className={styles.body}>
          <ReflectSheet sheet={sheet} defaultName={profile.name} />
        </div>
      </div>
    </article>
  );
}
