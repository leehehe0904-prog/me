"use client";

import { useEffect, useState } from "react";
import { CMS_URL } from "./cms";
import type { Saved } from "./sheet";

/** 軒赫在後台發佈的內容（cms/src/pages/api/student.json.ts）：學習單的答案和自我介紹 */
export type Student = {
  /** 學習單代號（sheetId）→ 填好的內容 */
  worksheets: Record<string, Saved>;
  /** card 依照順序是年齡、身分、運動、正在學；沒填的是空字串 */
  about: { intro: string[]; card: string[] } | null;
};

let cache: Promise<Student> | undefined;
function fetchStudent(): Promise<Student> {
  cache ??= fetch(`${CMS_URL}/api/student.json`)
    .then((r) => {
      if (!r.ok) throw new Error(`CMS ${r.status}`);
      return r.json() as Promise<Student>;
    })
    .catch((e) => {
      cache = undefined;
      throw e;
    });
  return cache;
}

/** 還沒讀到、沒有後台或讀不到時是 null：頁面照樣顯示網站裡原本的內容 */
export function useStudent(): Student | null {
  const [student, setStudent] = useState<Student | null>(null);
  useEffect(() => {
    if (!CMS_URL) return;
    let live = true;
    fetchStudent().then(
      (s) => live && setStudent(s),
      () => {},
    );
    return () => {
      live = false;
    };
  }, []);
  return student;
}
