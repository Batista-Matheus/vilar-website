import { Suspense } from "react";
import { Essentials } from "@/components/essentials/account";
export const metadata = {
  title: "Vilar Essentials | Rental workspace",
  robots: { index: false, follow: false },
};
export default function Page() {
  return <Suspense fallback={<p>Opening Essentials…</p>}><Essentials /></Suspense>;
}
