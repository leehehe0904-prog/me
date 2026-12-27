import { getLesson, lessonNumbers } from "@/content/reflect";
import { lessonMeta } from "@/lib/routes";
import ReflectView from "@/views/ReflectView";

export const dynamicParams = false;
export const generateStaticParams = () => lessonNumbers.map((n) => ({ n }));

export async function generateMetadata({ params }: PageProps<"/learning/c/[n]">) {
  return lessonMeta((await params).n, "zh");
}

export default async function Page({ params }: PageProps<"/learning/c/[n]">) {
  const { n } = await params;
  return <ReflectView sheet={getLesson(n, "zh")} lang="zh" back={{ href: "/#c", label: "計算機概論與 C 語言基礎" }} />;
}
