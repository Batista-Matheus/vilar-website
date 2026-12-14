import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function sitemap():MetadataRoute.Sitemap{
 return ["","about","compare","fr","faq","fr/faq","pilot","platform","ask-lya","ai-triage","automations","compliance","demo","finance","openlobby","parking-lockers","pricing","privacy","residents","security","terms","turnovers","vendors"].map(slug=>({url:"https://vilar.ca/"+slug}));
}
