import type { ReactNode } from "react";
import styles from "./SectionHead.module.css";

type Props = {
  title: ReactNode;
  lead?: ReactNode;
  /** 放在標題右邊的連結 */
  action?: ReactNode;
};

export default function SectionHead({ title, lead, action }: Props) {
  return (
    <div className={styles.head}>
      <div>
        <h2 className={styles.title}>{title}</h2>
        {lead ? <p className={styles.lead}>{lead}</p> : null}
      </div>
      {action}
    </div>
  );
}
