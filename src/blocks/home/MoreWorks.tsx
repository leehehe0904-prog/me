"use client";

import { translator, type Lang } from "@/lib/i18n";
import BlockPicture from "../BlockPicture";
import { useBlock } from "../useBlock";
import type { More as Content } from "./more.block";
import styles from "./more.module.css";
import section from "./section.module.css";

export default function MoreWorks({ content, lang }: { content: Content; lang: Lang }) {
  const t = translator(lang);
  const { items } = useBlock("home.more", content);
  // 空的時候只留位置：後台「看網站」的 #more 才會停在這裡，不會跳到最上面
  if (!items.length) return <div id="more" />;
  return (
    <div id="more" className={styles.more}>
      <h4 className={section.unit}>{t("更多作品", "More work")}</h4>
      <ul className={styles.list}>
        {items.map((x, i) => (
          <li key={i} data-reveal>
            <BlockPicture picture={x.picture} alt={x.title} />
            <h5>{x.title}</h5>
            {x.body ? <p>{x.body}</p> : null}
            {x.link ? (
              <a href={x.link} target="_blank" rel="noopener noreferrer" className={section.textLink}>
                {t("打開看看", "Open")} <span aria-hidden="true">↗</span>
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
