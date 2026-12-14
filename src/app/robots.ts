import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function robots():MetadataRoute.Robots{
 return {rules:{userAgent:"*",allow:"/",disallow:["/admin","/api/","/workspace/","/experience/"]},sitemap:"https://vilar.ca/sitemap.xml"};
}
