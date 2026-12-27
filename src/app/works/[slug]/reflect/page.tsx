import { notFound } from "next/navigation";
import { getReflect, reflectSlugs } from "@/content/reflect";
import { getWork } from "@/content/works";
import { reflectMeta } from "@/lib/routes";
import ReflectView from "@/views/ReflectView";

export const dynamicParams = false;
export const generateStaticParams = () => reflectSlugs.map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/works/[slug]/reflect">) {
  return reflectMeta((await params).slug, "zh");
}

export default async function Page({ params }: PageProps<"/works/[slug]/reflect">) {
  const { slug } = await params;
  const sheet = getReflect(slug, "zh");
  const work = getWork(slug, "zh");
  if (!sheet || !work) notFound();
  return <ReflectView sheet={sheet} lang="zh" back={{ href: `/works/${slug}/#reflect`, label: work.title }} />;
}
