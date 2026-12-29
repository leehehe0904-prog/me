"use client";

import { useEffect, useState } from "react";

/**
 * 目前讀到哪一段：以畫面上方 30% 的那條線為準，線經過哪一段就是哪一段。
 * 還在第一段上面時是 null。換頁後段落會重新產生，所以要給 page（網址）。
 */
export function useActiveSection(ids: readonly string[], page: string) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join(" ");

  useEffect(() => {
    const sections = key.split(" ").flatMap((id) => document.getElementById(id) ?? []);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          else if (e.target === sections[0] && e.boundingClientRect.top > (e.rootBounds?.top ?? 0)) setActive(null);
        }
      },
      { rootMargin: "-30% 0px -69% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [key, page]);

  return active;
}
