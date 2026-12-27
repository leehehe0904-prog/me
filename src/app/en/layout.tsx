import type { Metadata } from "next";
import { getProfile } from "@/content/profile";

const profile = getProfile("en");

export const metadata: Metadata = {
  title: { absolute: `${profile.name} | Portfolio`, template: `%s | ${profile.name}` },
  description: profile.description,
  openGraph: {
    title: `${profile.name} | Portfolio`,
    description: profile.description,
    type: "website",
    locale: "en_US",
  },
};

export default function EnglishLayout({ children }: LayoutProps<"/en">) {
  return children;
}
