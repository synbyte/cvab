import StaffShell from "@/components/admin/StaffShell";

const links = [
  { href: "/court-admin/documents", label: "Documents" },
  { href: "/court-admin/announcements", label: "Announcements" },
  { href: "/court-admin/sms", label: "SMS" },
];

export default function CourtAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StaffShell base="court-admin" links={links}>
      {children}
    </StaffShell>
  );
}