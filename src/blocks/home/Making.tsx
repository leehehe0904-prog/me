"use client";

import IntroAnimation from "@/components/IntroAnimation";
import SectionHead from "@/components/SectionHead";
import { useBlock } from "../useBlock";
import type { Making as Content } from "./making.block";
import section from "./section.module.css";

export default function Making({ content }: { content: Content }) {
  const { title, lead } = useBlock("home.making", content);
  return (
    <section id="intro" className={`${section.section} ${section.sunken}`}>
      <div className="container">
        <SectionHead title={title} lead={lead} />
        <IntroAnimation />
      </div>
    </section>
  );
}
