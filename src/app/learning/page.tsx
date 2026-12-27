import { learningMeta } from "@/lib/routes";
import LearningView from "@/views/LearningView";

export const metadata = learningMeta("zh");

export default function Page() {
  return <LearningView lang="zh" />;
}
