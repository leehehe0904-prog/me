"use client";

import Link from "next/link";
import { getProfile } from "@/content/profile";
import { ADMIN_URL } from "@/lib/cms";
import { localize, translator } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";
import Seal from "./Seal";
import styles from "./SiteFooter.module.css";

export default function SiteFooter() {
  const lang = useLang();
  const t = translator(lang);
  const profile = getProfile(lang);
  return (
    <footer className={styles.footer} data-print="hide">
      <div className="container">
        <p className={styles.big} data-reveal>
          {t("下一款遊戲，", "The next game")}
          <br />
          {t("製作中", "is in the making")}
          <span className={styles.cursor} aria-hidden="true" />
        </p>

        <div className={styles.base}>
          <span className={styles.sign}>
            <Seal size={22} />© 2026 {profile.name}
          </span>
          <ul className={styles.links}>
            <li>
              <Link href={localize(lang, "/learning/")}>{t("學習報告", "Learning report")}</Link>
            </li>
            <li>
              <a href={profile.github} target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
            </li>
            {ADMIN_URL ? (
              <li>
                <a href={ADMIN_URL} target="_blank" rel="noopener noreferrer">
                  {t("後台登入", "Admin sign-in")} ↗
                </a>
              </li>
            ) : null}
          </ul>
        </div>
      </div>
    </footer>
  );
}
