import { workSlugs } from "@/content/works";
import { workMeta } from "@/lib/routes";
import WorkView from "@/views/WorkView";

export const dynamicParams = false;
export const generateStaticParams = () => workSlugs.map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/works/[slug]">) {
  return workMeta((await params).slug, "zh");
}

export default async function Page({ params }: PageProps<"/works/[slug]">) {
  return <WorkView slug={(await params).slug} lang="zh" />;
}
