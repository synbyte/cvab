import { createAdminClient } from "@/lib/supabase/admin";
import { buildExternalAccessibleHtml } from "@/lib/documents/external-accessible-html";
import { NextRequest, NextResponse } from "next/server";

const BUCKET = "court-files";

export const dynamic = "force-dynamic";

const HTML_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "private, no-store, max-age=0, must-revalidate",
  Pragma: "no-cache",
} as const;

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = createAdminClient();
  const { data: doc } = await admin
    .from("documents")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!doc) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!doc.accessible_path && doc.external_url) {
    const html = buildExternalAccessibleHtml(doc.title, doc.external_url);
    try {
      await admin.from("document_events").insert({
        document_id: params.id,
        event_type: "view",
      });
    } catch {
      /* analytics optional */
    }
    return new NextResponse(html, { headers: HTML_HEADERS });
  }

  if (!doc.accessible_path) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    await admin.from("document_events").insert({
      document_id: params.id,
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
  const res = new NextResponse(html, { headers: HTML_HEADERS });
  res.headers.set("X-Accessible-Version", doc.updated_at ?? "");
  return res;
}