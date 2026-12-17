import type { Metadata } from "next";
import { DemoPage } from "@/components/demo/demo-page";

export const metadata: Metadata = {
  alternates: {canonical:"/demo"},
  title: "Interactive Demo",
  description:
    "Explore Vilar OS for seven days with sample data as a Building Manager, Resident, Vendor or Head Office team member.",
};

export default function Page() {
  return <DemoPage preview={process.env.VERCEL_ENV==="preview"&&!process.env.SUPABASE_SERVICE_ROLE_KEY} />;
}
