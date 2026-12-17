import { serveAccessibleHtml } from "@/lib/documents/accessible-response";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  return serveAccessibleHtml(params.id);
}
