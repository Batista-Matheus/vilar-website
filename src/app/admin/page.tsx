import { Admin } from "@/components/admin/admin";
import "./admin.css";
export const metadata = {
  title: "Vilar Admin",
  description: "Private commercial workspace",
  robots: {index:false,follow:false},
};
export default function AdminPage() {
  return <Admin preview={process.env.NEXT_PUBLIC_SHOWCASE==="1"}/>;
}

