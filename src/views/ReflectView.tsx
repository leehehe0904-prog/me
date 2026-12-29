import Link from "next/link";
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

          {/* 還沒寫的才需要說明去哪裡寫 */}
          <WhenFilled
            id={sheetId(sheet)}
            initial={!!sheet.answers}
            yes={null}
            no={
              <aside className={styles.how}>
                <p>{t("這一張還沒有發佈的答案。在後台寫好、按「發佈」以後，就會出現在這裡。", "No answers published yet. They appear here once they are published from the admin.")}</p>
                {ADMIN_URL ? (
                  <a href={`${ADMIN_URL}/plugins/site/`}>
                    {t("到後台寫學習單", "Write it in the admin")} <span aria-hidden="true">→</span>
                  </a>
                ) : null}
              </aside>
            }
          />
        </div>
      </header>

      <div className="container">
        <div className={styles.body}>
          <ReflectSheet sheet={sheet} />
        </div>
      </div>
    </article>
  );
}
