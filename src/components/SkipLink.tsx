"use client";

import { translator } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

export default function SkipLink() {
  return (
    <a className="skip-link" href="#main">
      {translator(useLang())("跳到主要內容", "Skip to main content")}
    </a>
  );
}
