import { Solution, solutionMeta } from "@/components/solutions/solution";

export const metadata = solutionMeta(true, false);

export default function Page() {
  return <Solution connect={true} fr={false} />;
}
