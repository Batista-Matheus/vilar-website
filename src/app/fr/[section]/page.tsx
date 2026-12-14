import {notFound} from "next/navigation";
import {FrenchSection} from "@/components/growth/french-section";
import {frenchPages} from "@/lib/fr-pages";
type Props={params:Promise<{section:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return Object.keys(frenchPages).map(section=>({section}))}
export async function generateMetadata({params}:Props){
 const {section}=await params;
 if(!Object.hasOwn(frenchPages,section))notFound();
 const page=frenchPages[section];
 return {title:page.title,description:page.intro,alternates:{canonical:"/fr/"+section,languages:{"fr-CA":"/fr/"+section,"en-CA":"/"+section}}};
}
export default async function Page({params}:Props){
 const {section}=await params;
 if(!Object.hasOwn(frenchPages,section))notFound();
 return <FrenchSection key={section} slug={section} page={frenchPages[section]}/>;
}
