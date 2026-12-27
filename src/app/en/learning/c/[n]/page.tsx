import { getLesson, lessonNumbers } from "@/content/reflect";
import { lessonMeta } from "@/lib/routes";
import ReflectView from "@/views/ReflectView";

export const dynamicParams = false;
export const generateStaticParams = () => lessonNumbers.map((n) => ({ n }));

export async function generateMetadata({ params }: PageProps<"/en/learning/c/[n]">) {
  return lessonMeta((await params).n, "en");
}

export default async function Page({ params }: PageProps<"/en/learning/c/[n]">) {
  const { n } = await params;
  return <ReflectView sheet={getLesson(n, "en")} lang="en" back={{ href: "/en/#c", label: "Introduction to computers and C basics" }} />;
}
