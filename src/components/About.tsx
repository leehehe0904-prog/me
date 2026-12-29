"use client";

import { useStudent } from "@/lib/student";

type Props = { lines: string[]; className?: string };

/**
 * 關於我：先顯示網站裡寫好的內容，軒赫在後台發佈過「自我介紹」就換成那一份。
 * 英文版沒有翻譯可以用，維持原本的內容（custom＝false）。
 */
export function AboutText({ lines, className, custom }: Props & { custom: boolean }) {
  const about = useStudent()?.about;
  const shown = custom && about?.intro.length ? about.intro : lines;
  return shown.map((p, i) => (
    // 用順序當 key，換內容時保留同一個元素，已經淡入的不會再消失；多出來的段落直接顯示
    <p key={i} className={i === 0 ? className : undefined} data-reveal={i < lines.length ? "" : undefined}>
      {p}
    </p>
  ));
}

export function AboutCard({ rows, custom }: { rows: string[][]; custom: boolean }) {
  const about = useStudent()?.about;
  return rows.map(([k, v], i) => (
    <div key={k}>
      <dt>{k}</dt>
      <dd>{(custom && about?.card[i]) || v}</dd>
    </div>
  ));
}
