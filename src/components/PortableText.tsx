import type { ReactNode } from "react";
import { safeUrl, type Block } from "@/lib/cms";

/** 把後台文章的內容（Portable Text）畫成網頁：段落、標題、引言、清單、粗體斜體、連結、圖片 */
export default function PortableText({ blocks }: { blocks: Block[] }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.listItem) {
      // 連續、同一種的清單項目收成一個清單
      const kind = b.listItem;
      const items: ReactNode[] = [];
      for (; blocks[i]?.listItem === kind; i++) items.push(<li key={i}>{spans(blocks[i])}</li>);
      i--;
      out.push(kind === "number" ? <ol key={`l${i}`}>{items}</ol> : <ul key={`l${i}`}>{items}</ul>);
    } else {
      out.push(<BlockView key={b._key ?? i} block={b} />);
    }
  }
  return <>{out}</>;
}

function BlockView({ block }: { block: Block }) {
  if (block._type === "image") {
    const src = safeUrl(block.asset?.url);
    if (!src) return null;
    return (
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element -- 圖片在後台的網域，靜態網站沒辦法先處理 */}
        <img src={src} alt={block.alt ?? ""} loading="lazy" />
        {block.caption ? <figcaption>{block.caption}</figcaption> : null}
      </figure>
    );
  }
  if (block._type === "break") return <hr />;
  if (block._type !== "block") return null;
  const children = spans(block);
  switch (block.style) {
    case "h1":
    case "h2":
      return <h2>{children}</h2>;
    case "h3":
      return <h3>{children}</h3>;
    case "h4":
    case "h5":
    case "h6":
      return <h4>{children}</h4>;
    case "blockquote":
      return <blockquote>{children}</blockquote>;
    default:
      return <p>{children}</p>;
  }
}

function spans(block: Block): ReactNode[] {
  return (block.children ?? []).map((s, i) => {
    let node: ReactNode = s.text ?? "";
    for (const m of s.marks ?? []) {
      if (m === "strong") node = <strong>{node}</strong>;
      else if (m === "em") node = <em>{node}</em>;
      else if (m === "underline") node = <u>{node}</u>;
      else if (m === "strike-through") node = <s>{node}</s>;
      else if (m === "code") node = <code>{node}</code>;
      else {
        const def = block.markDefs?.find((d) => d._key === m);
        const href = def?._type === "link" ? safeUrl(def.href) : undefined;
        if (href)
          node = (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {node}
            </a>
          );
      }
    }
    return <span key={s._key ?? i}>{node}</span>;
  });
}
