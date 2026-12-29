"use client";

import { useStudent } from "@/lib/student";
import { useLang } from "@/lib/useLang";

/**
 * 區塊現在要顯示的內容：先用網站裡原本的（initial），軒赫在後台發佈過就換成那一份。
 * 後台只有中文，英文版維持原本的內容。
 */
export function useBlock<C extends object>(id: string, initial: C): C {
  const lang = useLang();
  const published = useStudent()?.blocks?.[id];
  return lang === "zh" && published ? { ...initial, ...published } : initial;
}

/** 只需要區塊裡的一段文字時用 */
export function BlockText({ id, field, initial }: { id: string; field: string; initial: string }) {
  return useBlock(id, { [field]: initial })[field];
}
