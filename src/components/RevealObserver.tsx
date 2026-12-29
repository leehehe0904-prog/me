"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** 看到 data-reveal 的元素進入畫面時，加上 data-visible 讓它淡入 */
export default function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const find = () => document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-visible])");
    if (!("IntersectionObserver" in window)) {
      find().forEach((el) => (el.dataset.visible = "true"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.visible = "true";
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const watch = () => find().forEach((el) => io.observe(el));
    watch();
    // 讀到後台的內容以後才出現的項目，也要能淡入
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
