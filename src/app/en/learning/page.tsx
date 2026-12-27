import { learningMeta } from "@/lib/routes";
import LearningView from "@/views/LearningView";

export const metadata = learningMeta("en");

export default function Page() {
  return <LearningView lang="en" />;
}
