"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getProfile } from "@/content/profile";
import { langOf, localize, switchPath, translator } from "@/lib/i18n";
import Seal from "./Seal";
import styles from "./SiteHeader.module.css";
import ThemeToggle from "./ThemeToggle";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const lang = langOf(pathname);
  const t = translator(lang);
  const profile = getProfile(lang);

  const links = [
    { href: "/#about", label: t("關於我", "About me") },
    { href: "/#works", label: t("作品", "Games") },
    { href: "/#learning", label: t("學習成果", "Learning") },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // 站內換語言不會重新載入頁面，所以要自己更新 <html lang>
  useEffect(() => {
    document.documentElement.lang = lang === "en" ? "en" : "zh-Hant-TW";
  }, [lang]);

  // 換頁時關閉手機選單（在 render 時比對路徑，React 建議的寫法）
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const other = switchPath(pathname);

  return (
    <header className={styles.header} data-print="hide" data-scrolled={scrolled || open} data-open={open}>
      <div className={`container ${styles.bar}`}>
        <Link
          href={localize(lang, "/")}
          className={styles.brand}
          aria-label={t(`${profile.name}，回到首頁`, `${profile.name}, home`)}
        >
          <Seal size={30} />
          <span className={styles.name}>{profile.name}</span>
        </Link>

        <nav className={styles.nav} aria-label={t("主要導覽", "Main")}>
          {links.map((l) => (
            <Link key={l.href} href={localize(lang, l.href)} className={styles.link}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className={styles.tools}>
          <Link
            href={other}
            className={styles.lang}
            hrefLang={lang === "en" ? "zh-Hant-TW" : "en"}
            lang={lang === "en" ? "zh-Hant-TW" : "en"}
            onClick={(e) => {
              // 文章頁的網址後面有 ?slug=，換語言時要一起帶過去
              if (!window.location.search) return;
              e.preventDefault();
              router.push(other + window.location.search);
            }}
          >
            {t("English", "中文")}
          </Link>
          <ThemeToggle className={styles.icon} />
        </div>

        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="visually-hidden">{open ? t("關閉選單", "Close menu") : t("開啟選單", "Open menu")}</span>
          <span className={styles.bars} aria-hidden="true" />
        </button>
      </div>

      <div id="mobile-menu" className={styles.sheet} hidden={!open}>
        <nav className="container" aria-label={t("手機導覽", "Mobile")}>
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <Link href={localize(lang, l.href)} className={styles.sheetLink} onClick={() => setOpen(false)}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
