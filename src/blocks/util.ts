/** 1 → 01 */
export const pad = (n: number) => String(n).padStart(2, "0");

/** 作品區塊的代號。放在這裡而不是 work.block.ts，瀏覽器才不用下載整份內容 */
export const workBlockId = (slug: string) => `work.${slug}`;
