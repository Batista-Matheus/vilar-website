import { Solution, solutionMeta } from "@/components/solutions/solution";

export const metadata = solutionMeta(false, true);

export default function Page() {
  return <Solution connect={false} fr={true} />;
}
