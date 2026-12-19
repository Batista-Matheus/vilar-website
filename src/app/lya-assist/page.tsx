import { Solution, solutionMeta } from "@/components/solutions/solution";

export const metadata = solutionMeta(false, false);

export default function Page() {
  return <Solution connect={false} fr={false} />;
}
