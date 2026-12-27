import { Suspense } from "react";
import { articlesMeta } from "@/lib/routes";
import ArticleView from "@/views/ArticleView";

export const metadata = articlesMeta("zh");

export default function Page() {
  return (
    <Suspense>
      <ArticleView lang="zh" />
    </Suspense>
  );
}
