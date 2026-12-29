"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { translator } from "@/lib/i18n";
import { useActiveSection } from "@/lib/useActiveSection";
import { useLang } from "@/lib/useLang";
import styles from "./PageToc.module.css";

type Part = { id: string; no?: string; label: string };

/** 長頁面的目錄：桌機在左側固定，手機變成頂端可橫向滑動的標籤列；目前讀到哪一段會標出來 */
export default function PageToc({ parts }: { parts: readonly Part[] }) {
  const t = translator(useLang());
  const active = useActiveSection(parts.map((p) => p.id), usePathname()) ?? parts[0].id;

  // 手機的橫向標籤列：讓目前這一段的標籤保持在畫面內
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>(`a[href="#${active}"]`);
    if (!list || !link || list.scrollWidth <= list.clientWidth) return;
    // offsetLeft 都是相對於目錄外框（sticky），先扣掉標籤列本身的位置
    const left = link.offsetLeft - list.offsetLeft - (list.clientWidth - link.offsetWidth) / 2;
    list.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  return (
    <nav className={styles.toc} aria-label={t("目錄", "Contents")}>
      <ol ref={listRef}>
        {parts.map((p) => (
          <li key={p.id}>
            <a href={`#${p.id}`} aria-current={active === p.id ? "location" : undefined} className={styles.link}>
              {p.no ? <span className={styles.no}>{p.no}</span> : null}
              {p.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
