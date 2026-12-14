import type { Metadata } from "next";
import { DemoPage } from "@/components/demo/demo-page";

export const metadata: Metadata = {
  alternates: {canonical:"/demo"},
  title: "Interactive Demo",
  description:
    "Try Vilar’s limited demo with sample data. Explore Manager OS, Vendor, Resident and Head Office workspaces.",
};

export default function Page() {
  return <DemoPage />;
}
