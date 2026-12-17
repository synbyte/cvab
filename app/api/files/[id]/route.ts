import { createAdminClient } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";

const BUCKET = "court-files";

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

  try {
    await admin.from("document_events").insert({
      document_id: params.id,
      event_type: "download",
    });
  } catch {
    // Do not block downloads if analytics insert fails
  }

  if (doc.external_url) {
    return NextResponse.redirect(doc.external_url, 302);
  }

  if (!doc.original_path) {
    return NextResponse.json({ error: "No file" }, { status: 404 });
  }

  const { data, error } = await admin.storage
    .from(BUCKET)
    .download(doc.original_path);

  if (error || !data) {
    return NextResponse.json({ error: "File missing" }, { status: 404 });
  }

  const buffer = Buffer.from(await data.arrayBuffer());
  const pathName = (doc.original_path as string) || "";
  const fileName = pathName.split("/").pop() || `${doc.title}.pdf`;
  const mime =
    (doc.mime_type as string) ||
    (fileName.toLowerCase().endsWith(".pdf")
      ? "application/pdf"
      : "application/octet-stream");
  const inline =
    mime === "application/pdf" ||
    mime.startsWith("image/") ||
    mime === "text/html";

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": mime,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${encodeURIComponent(fileName)}"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}