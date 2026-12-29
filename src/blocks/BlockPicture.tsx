import Image from "next/image";
import type { Shot } from "@/content/works";
import { safeUrl } from "@/lib/cms";
import type { Picture } from "./define";

type Props = { picture: Picture | null; /** 網站裡原本的圖片：檔名 → 圖片 */ shots?: Record<string, Shot>; alt: string; sizes?: string };

export default function BlockPicture({ picture, shots, alt, sizes }: Props) {
  if (!picture) return null;
  if ("asset" in picture) {
    const shot = shots?.[picture.asset];
    return shot ? <Image src={shot.src} alt={shot.alt} placeholder="blur" sizes={sizes} /> : null;
  }
  const src = safeUrl(picture.url);
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- 圖片在後台，靜態網站沒辦法先處理
    <img src={src} alt={alt} width={picture.width} height={picture.height} loading="lazy" />
  ) : null;
}
