import { Solution, solutionMeta } from "@/components/solutions/solution";

export const metadata = solutionMeta(true, true);

export default function Page() {
  return <Solution connect={true} fr={true} />;
}
