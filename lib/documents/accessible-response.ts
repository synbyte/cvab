import { createAdminClient } from "@/lib/supabase/admin";
import { buildExternalAccessibleHtml } from "@/lib/documents/external-accessible-html";
import { NextResponse } from "next/server";
import { unstable_noStore as noStore } from "next/cache";

const BUCKET = "court-files";

export const ACCESSIBLE_HTML_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "private, no-store, max-age=0, must-revalidate",
  Pragma: "no-cache",
  "CDN-Cache-Control": "no-store",
  "Vercel-CDN-Cache-Control": "no-store",
} as const;

export function accessibleViewHref(
  id: string,
  updatedAt?: string | null
) {
  const v = updatedAt ? `/${encodeURIComponent(updatedAt)}` : "";
  return `/view/${id}${v}`;
}

export async function serveAccessibleHtml(documentId: string) {
  noStore();
  const admin = createAdminClient();
  const { data: doc } = await admin
    .from("documents")
    .select("*")
    .eq("id", documentId)
    .single();

  if (!doc) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!doc.accessible_path && doc.external_url) {
    const html = buildExternalAccessibleHtml(doc.title, doc.external_url);
    try {
      await admin.from("document_events").insert({
        document_id: documentId,
        event_type: "view",
      });
    } catch {
      /* analytics optional */
    }
    return new NextResponse(html, { headers: ACCESSIBLE_HTML_HEADERS });
  }

  if (!doc.accessible_path) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    await admin.from("document_events").insert({
      document_id: documentId,
      event_type: "view",
    });
  } catch {
    /* analytics optional */
  }

  const { data, error } = await admin.storage
    .from(BUCKET)
    .download(doc.accessible_path);

  if (error || !data) {
    return NextResponse.json({ error: "File missing" }, { status: 404 });
  }

  const html = await data.text();
  const res = new NextResponse(html, { headers: ACCESSIBLE_HTML_HEADERS });
  res.headers.set("X-Accessible-Version", doc.updated_at ?? "");
  return res;
}
