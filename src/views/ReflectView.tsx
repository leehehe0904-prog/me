import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import ReflectSheet from "@/components/ReflectSheet";
import WhenFilled from "@/components/WhenFilled";
import { getProfile } from "@/content/profile";
import type { Reflect } from "@/content/reflect";
import { ADMIN_URL } from "@/lib/cms";
import { translator, type Lang } from "@/lib/i18n";
import { sheetId } from "@/lib/sheet";
import styles from "./reflect.module.css";

/** 一張學習單：作品的心得單和 C 語言每一課的學習單共用 */
export default function ReflectView({
  sheet,
  lang,
  back,
}: {
  sheet: Reflect;
  lang: Lang;
  back: { href: string; label: string };
}) {
  const t = translator(lang);
  return (
    <article className={styles.page}>
      <header className={`container ${styles.head}`}>
        <Link href={back.href} className={styles.back}>
          <span aria-hidden="true">←</span> {back.label}
        </Link>

        <div className={styles.headGrid}>
          <div>
            <h1 className={styles.title}>{sheet.title}</h1>
            <p className={styles.summary}>{sheet.intro}</p>
          </div>

          <aside className={styles.metaBox} data-print="hide">
            {/* 已經填好的心得單只顯示答案，不需要作答說明 */}
            <WhenFilled
              id={sheetId(sheet)}
              initial={!!sheet.answers}
              yes={null}
              no={
                <ol className={styles.how}>
                  <li>{t("先讀題目和提示，用說的回答一次。", "Read the question and hint, and say your answer aloud first.")}</li>
                  <li>{t("不用按儲存，打的字會自動存在這台電腦的瀏覽器裡。", "No need to save: your words are kept in this browser.")}</li>
                  <li>{t("寫完印出來，或存成 PDF 放進學習檔案。", "When you finish, print it or save it as a PDF.")}</li>
                  {ADMIN_URL ? (
                    <li>
                      {t("想放到網站上：登入", "To show it on this site, sign in to the ")}
                      <a href={`${ADMIN_URL}/content/worksheets`}>{t("後台", "admin")}</a>
                      {t("，新增一份學習單，寫好按「發佈」。", ", add a worksheet, and publish it.")}
                    </li>
                  ) : null}
                </ol>
              }
            />
            <PrintButton className={styles.print} />
          </aside>
        </div>
      </header>

      <div className="container">
        <div className={styles.body}>
          <ReflectSheet sheet={sheet} defaultName={getProfile(lang).name} />
        </div>
      </div>
    </article>
  );
}
