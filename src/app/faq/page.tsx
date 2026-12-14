import { FAQ } from "@/components/growth/faq";

export const metadata = {
  title: "Frequently asked questions",
  description: "Explore Vilar’s free 60-day pilot, monthly plans, resident requests, building operations and Canadian hosting.",
  alternates: {canonical:"/faq", languages:{"en-CA":"/faq","fr-CA":"/fr/faq"}},
};
export default function Page() { return <FAQ />; }

