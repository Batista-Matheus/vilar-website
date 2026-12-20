import type { MetadataRoute } from "next";
import {frenchPages} from "@/lib/fr-pages";
export const dynamic = "force-static";
export default function sitemap():MetadataRoute.Sitemap{
 const base="https://www.vilar.ca";
 return ["","faq","landlords","lya-connect","lya-assist","pricing","terms","privacy",...Object.keys(frenchPages)].flatMap(slug=>{
  const en=base+"/"+slug,fr=base+"/fr"+(slug?"/"+slug:"");
  return [en,fr].map(url=>({url,alternates:{languages:{"en-CA":en,"fr-CA":fr}}}));
 });
}
