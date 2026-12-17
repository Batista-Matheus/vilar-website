import {json,unsubscribe} from "@/lib/demo-server";
export async function POST(req:Request){
  if(Number(req.headers.get("content-length"))>1024)return json({error:"invalid"},400);
  try{
    const code=new URL(req.url).searchParams.get("code")||"";
    const input=await req.formData();
    if(input.get("List-Unsubscribe")!=="One-Click"||!await unsubscribe(code))return json({error:"invalid"},400);
    return json({ok:true});
  }catch{return json({error:"unavailable"},503)}
}
