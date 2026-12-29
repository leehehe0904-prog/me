"use client";

import Link from "next/link";
import { localize, translator, type Lang } from "@/lib/i18n";
import { useBlock } from "../useBlock";
import type { CCourse as Content } from "./c-course.block";
import styles from "./c-course.module.css";
import section from "./section.module.css";

type Props = { content: Content; lang: Lang; tutor: string; lessons: string[] };

export default function CCourse({ content, lang, tutor, lessons }: Props) {
  const t = translator(lang);
  const { body } = useBlock("home.c", content);
  return (
    <div className={styles.cCourse} data-reveal>
      <div>
        <p>{body}</p>
        <a href={tutor} target="_blank" rel="noopener noreferrer" className={section.textLink}>
          {t("打開教學系統", "Open the tutor")} <span aria-hidden="true">↗</span>
        </a>
        <p className={styles.small}>{t("需要用 Google 帳號登入", "Needs a Google account to sign in")}</p>
      </div>
      <ul className={styles.lessons}>
        {lessons.map((n) => (
          <li key={n}>
            <Link href={localize(lang, `/learning/c/${n}/`)}>
              {t(`課程 ${n} 學習單`, `Lesson ${n} worksheet`)} <span aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
