"use client";

import { translator } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

/** 淺色／深色切換。一開始的主題由 layout.tsx 的小程式決定，圖示用 CSS 切換，不會閃 */
export default function ThemeToggle({ className }: { className?: string }) {
  const t = translator(useLang());
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };
  const label = t("切換淺色／深色模式", "Switch between light and dark mode");
  return (
    <button type="button" className={className} onClick={toggle} aria-label={label} title={label}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <path className="icon-moon" d="M16.5 11.8A7 7 0 0 1 8.2 3.5a7 7 0 1 0 8.3 8.3z" strokeLinejoin="round" />
        <g className="icon-sun">
          <circle cx="10" cy="10" r="3.4" />
          <path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4" />
        </g>
      </svg>
    </button>
  );
}
