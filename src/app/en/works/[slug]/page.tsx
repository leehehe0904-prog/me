import { workSlugs } from "@/content/works";
import { workMeta } from "@/lib/routes";
import WorkView from "@/views/WorkView";

export const dynamicParams = false;
export const generateStaticParams = () => workSlugs.map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/en/works/[slug]">) {
  return workMeta((await params).slug, "en");
}

export default async function Page({ params }: PageProps<"/en/works/[slug]">) {
  return <WorkView slug={(await params).slug} lang="en" />;
}
