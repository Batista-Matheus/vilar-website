import type { Metadata } from "next";
import { DemoPage } from "@/components/demo/demo-page";

export const metadata: Metadata = {
  alternates: {canonical:"/demo"},
  title: "Interactive Demo",
  description:
    "Open the Vilar AI application to walk through Manager OS, Head Office Command, and OpenLobby workflows.",
};

export default function Page() {
  return <DemoPage />;
}
