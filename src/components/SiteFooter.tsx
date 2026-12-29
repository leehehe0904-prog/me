"use client";

import Link from "next/link";
import { getProfile } from "@/content/profile";
import { ADMIN_URL } from "@/lib/cms";
import { localize, translator } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";
import Seal from "./Seal";
import styles from "./SiteFooter.module.css";

/** 頁尾：矮矮一列，左邊是名字，右邊是常用的連結 */
export default function SiteFooter() {
  const lang = useLang();
  const t = translator(lang);
  const profile = getProfile(lang);
  const links = [
    { href: "/#works", label: t("作品", "Work") },
    { href: "/learning/", label: t("學習報告", "Learning report") },
    { href: "/#c", label: t("C 語言學習單", "C worksheets") },
    { href: "/#psychology", label: t("心理學文章", "Psychology articles") },
    { href: profile.github, label: "GitHub" },
    ...(ADMIN_URL ? [{ href: ADMIN_URL, label: t("後台登入", "Admin sign-in") }] : []),
  ];

  return (
    <footer className={styles.footer} data-print="hide">
      <div className={`container ${styles.row}`}>
        <p className={styles.sign}>
          <Seal size={22} />© 2026 {profile.name}
        </p>
        <ul className={styles.links}>
          {links.map((l) => (
            <li key={l.href}>
              {l.href.startsWith("http") ? (
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label} <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <Link href={localize(lang, l.href)}>{l.label}</Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
