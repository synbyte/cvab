import StaffShell from "@/components/admin/StaffShell";

const links = [
  { href: "/webadmin/stats", label: "Stats" },
  { href: "/webadmin/staff", label: "Staff" },
  { href: "/webadmin/files", label: "Files" },
];

export default function WebadminLayout({ children }: { children: React.ReactNode }) {
  return (
    <StaffShell base="webadmin" links={links}>
      {children}
    </StaffShell>
  );
}