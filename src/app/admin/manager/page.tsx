import "../admin.css";
import { ManagerInvite } from "./manager-invite";
export const metadata={title:"Join Vilar OS",robots:{index:false,follow:false},referrer:"no-referrer"};
export default function Page(){return <ManagerInvite preview={process.env.NEXT_PUBLIC_SHOWCASE==="1"}/>}

