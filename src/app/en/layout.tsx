import type { Metadata } from "next";
import { getProfile } from "@/content/profile";

const profile = getProfile("en");

export const metadata: Metadata = {
  title: { absolute: `${profile.name} | ${profile.siteTitle}`, template: `%s | ${profile.name}` },
  description: profile.description,
  openGraph: {
    title: `${profile.name} | ${profile.siteTitle}`,
    description: profile.description,
    type: "website",
    locale: "en_US",
  },
};

export default function EnglishLayout({ children }: LayoutProps<"/en">) {
  return children;
}
