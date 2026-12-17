import { redirect } from "next/navigation";

export default function CourtAdminHome() {
  redirect("/court-admin/documents");
}