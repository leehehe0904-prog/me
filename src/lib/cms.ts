/** 後台（cms/ 資料夾的 EmDash 網站）網址，例如 https://hsuanhe-cms.xxx.workers.dev；還沒部署時是空的 */
export const CMS_URL = (process.env.NEXT_PUBLIC_CMS_URL ?? "").replace(/\/+$/, "");
export const ADMIN_URL = CMS_URL && `${CMS_URL}/_emdash/admin`;

export type Span = { _type: string; _key?: string; text?: string; marks?: string[] };
export type Block = {
  _type: string;
  _key?: string;
  style?: string;
  listItem?: "bullet" | "number";
  children?: Span[];
  markDefs?: { _key: string; _type: string; href?: string }[];
  asset?: { _ref?: string; url?: string };
  alt?: string;
  caption?: string;
};
export type Article = {
  slug: string;
  title: string;
  topic: string;
  excerpt: string;
  publishedAt: string | null;
  content: Block[];
};

let cache: Promise<Article[]> | undefined;

/** 讀已發布的文章。同一次瀏覽只抓一次；失敗的話下次會再試 */
export function fetchArticles(): Promise<Article[]> {
  cache ??= fetch(`${CMS_URL}/api/articles.json`)
    .then((r) => {
      if (!r.ok) throw new Error(`CMS ${r.status}`);
      return r.json() as Promise<{ articles: Article[] }>;
    })
    .then((d) => d.articles)
    .catch((e) => {
      cache = undefined;
      throw e;
    });
  return cache;
}

/** 只放行安全的連結；相對網址補上後台網域 */
export function safeUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url, CMS_URL || undefined);
    return ["http:", "https:", "mailto:"].includes(u.protocol) ? u.href : undefined;
  } catch {
    return undefined;
  }
}
