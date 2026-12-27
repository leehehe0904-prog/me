import { Suspense } from "react";
import { articlesMeta } from "@/lib/routes";
import ArticleView from "@/views/ArticleView";

export const metadata = articlesMeta("en");

export default function Page() {
  return (
    <Suspense>
      <ArticleView lang="en" />
    </Suspense>
  );
}
