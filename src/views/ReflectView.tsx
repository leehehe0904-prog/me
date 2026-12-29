import Link from "next/link";
import page from "@/components/page.module.css";
import PageToc from "@/components/PageToc";
import ReflectSheet from "@/components/ReflectSheet";
import WhenFilled from "@/components/WhenFilled";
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
    <article className={page.page}>
      <header className={`container ${page.head}`}>
        <Link href={back.href} className={page.back}>
          <span aria-hidden="true">←</span> {back.label}
        </Link>

        <div className={page.headGrid}>
          <div>
            <h1 className={`${page.title} ${styles.title}`}>{sheet.title}</h1>
            <p className={page.summary}>{sheet.intro}</p>
          </div>

          {/* 還沒寫的才需要說明去哪裡寫 */}
          <WhenFilled
            id={sheetId(sheet)}
            initial={!!sheet.answers}
            yes={null}
            no={
              <aside className={styles.how}>
                <p>{t("這一張還沒有發佈的答案。在後台寫好、按「發佈」以後，就會出現在這裡。", "No answers published yet. They appear here once they are published from the admin.")}</p>
                {ADMIN_URL ? <a href={`${ADMIN_URL}/plugins/site/`}>{t("到後台寫學習單", "Write it in the admin")}</a> : null}
              </aside>
            }
          />
        </div>
      </header>

      <div className="container split">
        <PageToc parts={sheet.parts.map((p) => ({ id: `part-${p.id}`, no: p.no, label: p.title }))} />
        <div className={styles.body}>
          <ReflectSheet sheet={sheet} />
        </div>
      </div>
    </article>
  );
}
