import { createAdminClient } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";

const BUCKET = "court-files";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = createAdminClient();
  const { data: announcement } = await admin
    .from("announcements")
    .select("hero_path, is_active")
    .eq("id", params.id)
    .single();

  if (!announcement?.is_active || !announcement.hero_path) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data, error } = await admin.storage
    .from(BUCKET)
    .download(announcement.hero_path);

  if (error || !data) {
    return NextResponse.json({ error: "Missing image" }, { status: 404 });
  }

  const buffer = Buffer.from(await data.arrayBuffer());
  const ext = announcement.hero_path.split(".").pop()?.toLowerCase();
  const type =
    ext === "png"
      ? "image/png"
      : ext === "webp"
        ? "image/webp"
        : "image/jpeg";

  return new NextResponse(buffer, {
    headers: { "Content-Type": type, "Cache-Control": "public, max-age=300" },
  });
}