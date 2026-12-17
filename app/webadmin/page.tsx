import { redirect } from "next/navigation";

export default function WebadminHome() {
  redirect("/webadmin/stats");
}