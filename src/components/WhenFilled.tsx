"use client";

import type { ReactNode } from "react";
import { useStudent } from "@/lib/student";

/** 學習單填好了沒：後台發佈過，或答案本來就寫在網站裡（initial） */
export default function WhenFilled({ id, initial, yes, no }: { id: string; initial: boolean; yes: ReactNode; no: ReactNode }) {
  const student = useStudent();
  return initial || student?.worksheets[id] ? yes : no;
}
