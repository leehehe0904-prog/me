import { notFound } from "next/navigation";
import { getReflect, reflectSlugs } from "@/content/reflect";
import { getWork } from "@/content/works";
import { reflectMeta } from "@/lib/routes";
import ReflectView from "@/views/ReflectView";

export const dynamicParams = false;
export const generateStaticParams = () => reflectSlugs.map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/en/works/[slug]/reflect">) {
  return reflectMeta((await params).slug, "en");
}

export default async function Page({ params }: PageProps<"/en/works/[slug]/reflect">) {
  const { slug } = await params;
  const sheet = getReflect(slug, "en");
  const work = getWork(slug, "en");
  if (!sheet || !work) notFound();
  return <ReflectView sheet={sheet} lang="en" back={{ href: `/en/works/${slug}/#reflect`, label: work.title }} />;
}
