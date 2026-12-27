import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Noto_Sans_TC, Noto_Serif_TC } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SkipLink from "@/components/SkipLink";
import RevealObserver from "@/components/RevealObserver";
import { getProfile } from "@/content/profile";
import "./globals.css";

const profile = getProfile("zh");

// 中文字型檔很大，Google 會切成很多小檔，用到哪個字才下載哪個，所以不預先載入
const sans = Noto_Sans_TC({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const serif = Noto_Serif_TC({
  variable: "--font-noto-serif",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const mono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  // 分享預覽圖需要完整網址；部署時由 GitHub Actions 帶入網站的網域
  metadataBase: new URL(process.env.PAGES_ORIGIN || "http://localhost:3000"),
  title: {
    default: `${profile.name}｜作品集`,
    template: `%s｜${profile.name}`,
  },
  description: profile.description,
  openGraph: {
    title: `${profile.name}｜作品集`,
    description: profile.description,
    type: "website",
    locale: "zh_TW",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2eee5" },
    { media: "(prefers-color-scheme: dark)", color: "#1b1916" },
  ],
};

/**
 * 畫面出現之前先決定主題和語言，才不會閃一下：
 * 選過主題就用選過的，沒選過就跟著系統；網址在 /en 底下就是英文。
 */
const BOOT = `(function(d){d.classList.add('js');var t;try{t=localStorage.getItem('theme')}catch(e){}
d.dataset.theme=t==='dark'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
if(location.pathname.slice(${(process.env.PAGES_BASE_PATH ?? "").length}).match(/^\\/en(\\/|$)/))d.lang='en'})(document.documentElement)`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant-TW" suppressHydrationWarning className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <SkipLink />
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <RevealObserver />
      </body>
    </html>
  );
}
