import Link from "next/link";
import { requireStaff } from "@/lib/auth/session";

export default async function StaffShell({
  children,
  base,
  links,
}: {
  children: React.ReactNode;
  base: "webadmin" | "court-admin";
  links: { href: string; label: string }[];
}) {
  const { role } = await requireStaff(
    base === "webadmin" ? "webadmin" : "court_admin"
  );

  return (
    <div className="min-h-screen w-full flex-1 bg-gray-50 pt-16">
      <header className="fixed top-0 left-0 right-0 z-40 border-b bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Link href={`/${base}`} className="font-semibold text-blue-800">
              {base === "webadmin" ? "Webadmin" : "Court Admin"}
            </Link>
            <nav className="hidden gap-3 text-sm md:flex">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="text-gray-600 hover:text-blue-700">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            {role === "webadmin" && base === "court-admin" ? (
              <Link href="/webadmin" className="text-blue-700">
                Webadmin
              </Link>
            ) : null}
            {role === "webadmin" ? (
              <Link href="/court-admin" className="text-blue-700">
                Court tools
              </Link>
            ) : null}
            <Link href="/" className="text-gray-500">
              Public site
            </Link>
            <form action="/auth/signout" method="post">
              <button type="submit" className="text-red-600">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}