import { translator } from "@/lib/i18n";
import { defineBlock } from "../define";

export type CCourse = { body: string };

export const cCourse = defineBlock<CCourse>({
  id: "home.c",
  title: "C 語言課",
  group: "首頁",
  path: "/#c",
  fields: { body: { kind: "text", label: "課程介紹" } },
  content: (lang) => ({
    body: translator(lang)(
      "先認識電腦是怎麼運作的，再學 C 語言的基礎，一課一課往上加。每一課在教學系統上看教材、做練習，上完寫一張學習單。已經用 C 語言做過一個小計算機。",
      "First how computers work, then the basics of C, one lesson at a time. Each lesson is read and practised in the online tutor, and ends with a worksheet. So far I've used C to make a small calculator.",
    ),
  }),
});
